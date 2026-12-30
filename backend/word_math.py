"""Render híbrido de LaTeX para documentos Word.

Ruta de salida:
1. OMML nativo y editable para la notación educativa habitual.
2. PNG transparente generado por Matplotlib para expresiones no soportadas.
3. Texto LaTeX original si ninguna de las rutas anteriores está disponible.

El módulo no modifica el HTML ni el resto de los runs del párrafo.
"""
from __future__ import annotations

import io
import re
from html import escape, unescape
from functools import lru_cache
from threading import Lock
from typing import Iterable

from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt


_XML_SPACE = "{http://www.w3.org/XML/1998/namespace}space"
_INVALID_XML_CHARS = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]")
_MAX_PNG_LATEX_CHARS = 1000
_MATPLOTLIB_LOCK = Lock()


def _clean_xml(value: str) -> str:
    return _INVALID_XML_CHARS.sub("", value) if value else ""


class UnsupportedLatex(ValueError):
    """La expresión debe pasar al render de imagen."""


def _find_unescaped(text: str, needle: str, start: int) -> int:
    pos = start
    length = len(text)
    while pos < length:
        idx = text.find(needle, pos)
        if idx == -1:
            return -1
        # Count preceding backslashes to skip escaped delimiters like \$ or \\$.
        backslashes = 0
        j = idx - 1
        while j >= 0 and text[j] == "\\":
            backslashes += 1
            j -= 1
        if backslashes % 2 == 0:
            return idx
        pos = idx + len(needle)
    return -1


def split_latex_segments(text: str):
    """Escáner lineal O(N) que devuelve (es_formula, contenido, es_bloque, fuente_original)."""
    source = text or ""
    length = len(source)
    cursor = 0
    pos = 0
    while pos < length:
        ch = source[pos]
        if ch == "\\":
            nxt = source[pos + 1] if pos + 1 < length else ""
            if nxt in ("[", "("):
                # Ensure backslash itself is unescaped.
                backslashes = 0
                j = pos - 1
                while j >= 0 and source[j] == "\\":
                    backslashes += 1
                    j -= 1
                if backslashes % 2 == 0:
                    close_delim = r"\]" if nxt == "[" else r"\)"
                    end_idx = source.find(close_delim, pos + 2)
                    if end_idx != -1 and end_idx > pos + 2:
                        if pos > cursor:
                            raw_text = source[cursor:pos]
                            yield False, raw_text, False, raw_text
                        raw = source[pos:end_idx + 2]
                        yield True, raw[2:-2].strip(), nxt == "[", raw
                        pos = end_idx + 2
                        cursor = pos
                        continue
            pos += 2
            continue
        if ch == "$":
            backslashes = 0
            j = pos - 1
            while j >= 0 and source[j] == "\\":
                backslashes += 1
                j -= 1
            if backslashes % 2 == 1:
                pos += 1
                continue
            if pos + 1 < length and source[pos + 1] == "$":
                end_idx = _find_unescaped(source, "$$", pos + 2)
                if end_idx != -1 and end_idx > pos + 2:
                    if pos > cursor:
                        raw_text = source[cursor:pos]
                        yield False, raw_text, False, raw_text
                    raw = source[pos:end_idx + 2]
                    yield True, raw[2:-2].strip(), True, raw
                    pos = end_idx + 2
                    cursor = pos
                    continue
                pos += 2
                continue
            end_idx = _find_unescaped(source, "$", pos + 1)
            if end_idx != -1 and end_idx > pos + 1:
                if pos > cursor:
                    raw_text = source[cursor:pos]
                    yield False, raw_text, False, raw_text
                raw = source[pos:end_idx + 1]
                yield True, raw[1:-1].strip(), False, raw
                pos = end_idx + 1
                cursor = pos
                continue
        pos += 1
    if cursor < length:
        raw_text = source[cursor:]
        yield False, raw_text, False, raw_text


def contains_latex(text: str) -> bool:
    return any(is_formula for is_formula, _, _, _ in split_latex_segments(text))


def uppercase_prose(text: str) -> str:
    """Uppercase headings without changing case-sensitive LaTeX commands."""
    return ''.join(original if is_formula else value.upper()
                   for is_formula, value, _, original in split_latex_segments(text))


def protect_math_html(text: str) -> str:
    """Keep comparisons such as $x<y$ from being consumed as HTML tags."""
    return ''.join(escape(unescape(original), quote=False) if is_formula else original
                   for is_formula, _, _, original in split_latex_segments(text))


def split_math_lines(text: str) -> list[str]:
    """Split prose lines while leaving multiline delimited equations intact."""
    lines = ['']
    for is_formula, value, _, original in split_latex_segments(text):
        if is_formula:
            lines[-1] += original
        else:
            parts = value.split('\n')
            lines[-1] += parts[0]
            lines.extend(parts[1:])
    return lines


def _math_text(value: str):
    cleaned = _clean_xml(value)
    run = OxmlElement("m:r")
    text = OxmlElement("m:t")
    if cleaned[:1].isspace() or cleaned[-1:].isspace():
        text.set(_XML_SPACE, "preserve")
    text.text = cleaned
    run.append(text)
    return run


def _set_math_run_style(run, style_value: str) -> None:
    properties = run.find(qn("m:rPr"))
    if properties is None:
        properties = OxmlElement("m:rPr")
        run.insert(0, properties)
    style = properties.find(qn("m:sty"))
    if style is None:
        style = OxmlElement("m:sty")
        properties.append(style)
    style.set(qn("m:val"), style_value)


def _container(name: str, children: Iterable):
    element = OxmlElement(name)
    for child in children:
        element.append(child)
    return element


def _script(name: str, base: list, value: list):
    root = OxmlElement(name)
    root.append(_container("m:e", base))
    slot = "m:sub" if name == "m:sSub" else "m:sup"
    root.append(_container(slot, value))
    return root


def _sub_sup(base: list, sub: list, sup: list):
    root = OxmlElement("m:sSubSup")
    root.append(_container("m:e", base))
    root.append(_container("m:sub", sub))
    root.append(_container("m:sup", sup))
    return root


_COMMANDS = {
    "pm": "±", "mp": "∓", "times": "×", "div": "÷", "cdot": "·",
    "le": "≤", "leq": "≤", "ge": "≥", "geq": "≥", "neq": "≠",
    "approx": "≈", "equiv": "≡", "in": "∈", "notin": "∉",
    "rightarrow": "→", "leftarrow": "←", "leftrightarrow": "↔",
    "Rightarrow": "⇒", "Leftarrow": "⇐", "Leftrightarrow": "⇔",
    "alpha": "α", "beta": "β", "gamma": "γ", "delta": "δ",
    "epsilon": "ε", "theta": "θ", "lambda": "λ", "mu": "μ",
    "pi": "π", "rho": "ρ", "sigma": "σ", "phi": "φ", "omega": "ω",
    "Delta": "Δ", "Sigma": "Σ", "Phi": "Φ", "Omega": "Ω",
    "infty": "∞", "partial": "∂", "sum": "∑", "prod": "∏", "int": "∫",
    "forall": "∀", "exists": "∃", "ldots": "…", "cdots": "⋯",
}

_NARY_STOP_CHARS = {"=", "+", "-", "<", ">"}


class _Parser:
    def __init__(self, latex: str):
        self.value = latex
        self.pos = 0

    def parse(self, stop: str | None = None, *, stop_chars: set[str] | None = None) -> list:
        output = []
        plain = []

        def flush():
            if plain:
                output.append(_math_text("".join(plain)))
                plain.clear()

        while self.pos < len(self.value):
            char = self.value[self.pos]
            if stop and self.value.startswith(stop, self.pos):
                break
            if stop_chars and char in stop_chars and (output or plain):
                break
            if char.isspace():
                plain.append(" ")
                self.pos += 1
                continue
            if char not in "\\{}_^":
                next_pos = self.pos + 1
                while next_pos < len(self.value) and self.value[next_pos].isspace():
                    next_pos += 1
                if next_pos >= len(self.value) or self.value[next_pos] not in "_^":
                    plain.append(char)
                    self.pos += 1
                    continue
                flush()
                self.pos = next_pos
                atom = [_math_text(char)]
            else:
                flush()
                if char == "}":
                    if stop:
                        break
                    raise UnsupportedLatex("Llave de cierre inesperada")
                atom = self._atom(stop=stop)

            sub = sup = None
            while self.pos < len(self.value):
                saved = self.pos
                self._skip_spaces()
                if self.pos >= len(self.value) or self.value[self.pos] not in "_^":
                    self.pos = saved
                    break
                marker = self.value[self.pos]
                self.pos += 1
                script_value = self._argument()
                if marker == "_":
                    if sub is not None:
                        raise UnsupportedLatex("Subíndice duplicado")
                    sub = script_value
                else:
                    if sup is not None:
                        raise UnsupportedLatex("Superíndice duplicado")
                    sup = script_value
            if sub is not None and sup is not None:
                atom = [_sub_sup(atom, sub, sup)]
            elif sub is not None:
                atom = [_script("m:sSub", atom, sub)]
            elif sup is not None:
                atom = [_script("m:sSup", atom, sup)]
            output.extend(atom)
        flush()
        return output

    def _atom(self, stop=None) -> list:
        if self.pos >= len(self.value):
            return []
        char = self.value[self.pos]
        if char == "{":
            return self._group()
        if char == "\\":
            return self._command(stop=stop)
        if char in "_^":
            raise UnsupportedLatex("Subíndice o superíndice sin base")
        self.pos += 1
        return [_math_text(char)]

    def _group(self) -> list:
        if self.value[self.pos] != "{":
            raise UnsupportedLatex("Se esperaba un grupo")
        self.pos += 1
        content = self.parse(stop="}")
        if self.pos >= len(self.value) or self.value[self.pos] != "}":
            raise UnsupportedLatex("Grupo LaTeX sin cerrar")
        self.pos += 1
        return content

    def _argument(self) -> list:
        self._skip_spaces()
        if self.pos >= len(self.value):
            raise UnsupportedLatex("Argumento LaTeX ausente")
        return self._group() if self.value[self.pos] == "{" else self._atom()

    def _skip_spaces(self):
        while self.pos < len(self.value) and self.value[self.pos].isspace():
            self.pos += 1

    def _delimiter(self):
        self._skip_spaces()
        match = re.match(r"\\(?:lbrace|rbrace|langle|rangle|lvert|rvert|vert|[{}|])|[()[\]|.]", self.value[self.pos:])
        if not match:
            raise UnsupportedLatex("Delimitador no soportado")
        token = match.group()
        self.pos += len(token)
        return {'\\lbrace': '{', '\\rbrace': '}', '\\{': '{', '\\}': '}',
                '\\langle': '⟨', '\\rangle': '⟩', '\\lvert': '|', '\\rvert': '|',
                '\\vert': '|', '\\|': '‖', '.': ''}.get(token, token)

    def _command(self, stop=None) -> list:
        self.pos += 1
        start = self.pos
        while self.pos < len(self.value) and self.value[self.pos].isalpha():
            self.pos += 1
        command = self.value[start:self.pos]
        if not command and self.pos < len(self.value):
            escaped = self.value[self.pos]
            self.pos += 1
            if escaped in "{}_$%#&":
                return [_math_text(escaped)]
            if escaped in ",;:! ":
                return [_math_text(" ")]
            raise UnsupportedLatex(f"Comando no soportado: \\{escaped}")

        if command in {"frac", "dfrac", "tfrac"}:
            numerator = self._argument()
            denominator = self._argument()
            fraction = OxmlElement("m:f")
            fraction.append(_container("m:num", numerator))
            fraction.append(_container("m:den", denominator))
            return [fraction]
        if command == "sqrt":
            self._skip_spaces()
            degree = []
            if self.pos < len(self.value) and self.value[self.pos] == "[":
                self.pos += 1
                degree = self.parse(stop="]")
                if self.pos >= len(self.value) or self.value[self.pos] != "]" or not degree:
                    raise UnsupportedLatex("Índice de raíz inválido")
                self.pos += 1
            radicand = self._argument()
            radical = OxmlElement("m:rad")
            props = OxmlElement("m:radPr")
            hide = OxmlElement("m:degHide")
            hide.set(qn("m:val"), "0" if degree else "1")
            props.append(hide)
            radical.append(props)
            radical.append(_container("m:deg", degree))
            radical.append(_container("m:e", radicand))
            return [radical]
        if command in {"text", "mathrm", "mathbf", "mathit"}:
            content = self._argument()
            style_val = {"mathbf": "b", "mathit": "i"}.get(command, "p")
            for element in content:
                for run in element.iter(qn("m:r")):
                    _set_math_run_style(run, style_val)
            return content
        if command in {"sin", "cos", "tan", "cot", "sec", "csc", "arcsin", "arccos", "arctan", "log", "ln", "exp", "max", "min"}:
            run = _math_text(command)
            _set_math_run_style(run, "p")
            return [run]
        if command in {"overline", "bar", "vec", "hat"}:
            content = self._argument()
            accent = OxmlElement("m:acc")
            properties = OxmlElement("m:accPr")
            character = OxmlElement("m:chr")
            character.set(qn("m:val"), {"overline": "\u0305", "bar": "\u0305", "vec": "\u20d7", "hat": "\u0302"}[command])
            properties.append(character)
            accent.append(properties)
            accent.append(_container("m:e", content))
            return [accent]
        if command in {"quad", "qquad"}:
            return [_math_text("  " if command == "qquad" else " ")]
        if command in {"displaystyle", "textstyle"}:
            return []
        if command == "left":
            left = self._delimiter()
            content = self.parse(stop=r"\right")
            if not self.value.startswith(r"\right", self.pos):
                raise UnsupportedLatex("Delimitador sin cerrar")
            self.pos += len(r"\right")
            right = self._delimiter()
            delimiter = OxmlElement("m:d")
            properties = OxmlElement("m:dPr")
            for name, value in (("m:begChr", left), ("m:endChr", right)):
                item = OxmlElement(name)
                item.set(qn("m:val"), value)
                properties.append(item)
            delimiter.append(properties)
            delimiter.append(_container("m:e", content))
            return [delimiter]
        if command in {"sum", "prod", "int"}:
            limits = {}
            self._skip_spaces()
            while self.pos < len(self.value) and self.value[self.pos] in "_^":
                marker = self.value[self.pos]
                if marker in limits:
                    raise UnsupportedLatex("Límite duplicado")
                self.pos += 1
                limits[marker] = self._argument()
                self._skip_spaces()
            content = self.parse(stop=stop, stop_chars=_NARY_STOP_CHARS)
            if not content:
                raise UnsupportedLatex("Operador sin expresión")
            operator = OxmlElement("m:nary")
            properties = OxmlElement("m:naryPr")
            for name, value in (("m:chr", _COMMANDS[command]), ("m:limLoc", "subSup"),
                                ("m:subHide", "0" if "_" in limits else "1"),
                                ("m:supHide", "0" if "^" in limits else "1")):
                item = OxmlElement(name)
                item.set(qn("m:val"), value)
                properties.append(item)
            operator.append(properties)
            operator.append(_container("m:sub", limits.get("_", [])))
            operator.append(_container("m:sup", limits.get("^", [])))
            operator.append(_container("m:e", content))
            return [operator]
        if command in _COMMANDS:
            return [_math_text(_COMMANDS[command])]
        raise UnsupportedLatex(f"Comando no soportado: \\{command}")


def latex_to_omml(latex: str):
    """Convierte el subconjunto seguro de LaTeX a un nodo m:oMath editable."""
    if not latex or len(latex) > 4000 or r"\begin" in latex or r"\end" in latex:
        raise UnsupportedLatex("Expresión vacía, demasiado grande o con entorno complejo")
    parser = _Parser(latex)
    try:
        children = parser.parse()
    except RecursionError as error:
        raise UnsupportedLatex("Expresión demasiado anidada") from error
    if parser.pos != len(parser.value):
        raise UnsupportedLatex("No se pudo consumir toda la expresión")
    equation = OxmlElement("m:oMath")
    for child in children:
        equation.append(child)
    return equation


@lru_cache(maxsize=128)
def _render_formula_png(latex: str, font_size: float) -> bytes | None:
    """Renderiza MathText bajo demanda con lock de hilo e inversión rápida en Pillow C."""
    if not latex or len(latex) > _MAX_PNG_LATEX_CHARS:
        return None
    try:
        from matplotlib.font_manager import FontProperties
        from matplotlib.mathtext import math_to_image
        from PIL import Image, ImageOps

        stream = io.BytesIO()
        with _MATPLOTLIB_LOCK:
            math_to_image(
                f"${latex}$",
                stream,
                prop=FontProperties(size=max(9.0, float(font_size) * 1.35)),
                dpi=200,
                format="png",
                color="black",
            )
        stream.seek(0)
        with Image.open(stream) as source:
            luminance = source.convert("L")
            alpha_mask = ImageOps.invert(luminance)
            transparent = Image.new("RGBA", source.size, (0, 0, 0, 0))
            transparent.putalpha(alpha_mask)
            output = io.BytesIO()
            transparent.save(output, format="PNG", dpi=(200, 200))
        return output.getvalue()
    except Exception:
        return None


def _append_formula_image(paragraph, latex: str, font_size: float, display: bool) -> bool:
    image = _render_formula_png(latex, font_size)
    if not image:
        return False
    try:
        from PIL import Image

        stream = io.BytesIO(image)
        with Image.open(stream) as bitmap:
            width_px, height_px = bitmap.size
        stream.seek(0)
        width_inches = max(0.12, width_px / 200)
        height_inches = max(0.12, height_px / 200)
        max_width = 6.1 if display else 2.8
        scale = min(1.0, max_width / width_inches)
        if not display and height_inches * scale < 0.16:
            scale = min(max_width / width_inches, 0.16 / height_inches)
        paragraph.add_run().add_picture(stream, width=Inches(width_inches * scale))
        return True
    except Exception:
        return False


def append_mixed_text(
    paragraph,
    text: str,
    *,
    font_name: str = "Arial",
    font_size: float = 9.5,
    bold: bool = False,
    italic: bool = False,
    underline: bool = False,
    font_color=None,
) -> list[str]:
    """Añade texto y fórmulas al mismo párrafo sin aplanar sus estilos.

    Retorna las rutas usadas (``text``, ``omml``, ``image`` o ``latex-text``),
    lo que permite probar el fallback sin inspeccionar detalles internos.
    """
    routes = []
    cleaned_input = _clean_xml(text or "")
    segments = list(split_latex_segments(cleaned_input))
    only_display = len(segments) == 1 and segments[0][0] and segments[0][2]
    if only_display:
        paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER

    for is_formula, value, display, original in segments:
        if not is_formula:
            if not value:
                continue
            run = paragraph.add_run(value)
            run.font.name = font_name
            run.font.size = Pt(font_size)
            run.bold = bold
            run.italic = italic
            run.underline = underline
            if font_color is not None:
                run.font.color.rgb = font_color
            routes.append("text")
            continue
        try:
            equation = latex_to_omml(value)
            for math_run in equation.iter(qn("m:r")):
                props = OxmlElement("w:rPr")
                fonts = OxmlElement("w:rFonts")
                fonts.set(qn("w:ascii"), "Cambria Math")
                fonts.set(qn("w:hAnsi"), "Cambria Math")
                props.append(fonts)
                size = OxmlElement("w:sz")
                size.set(qn("w:val"), str(round(font_size * 2)))
                props.append(size)
                if font_color is not None:
                    color = OxmlElement("w:color")
                    color.set(qn("w:val"), str(font_color))
                    props.append(color)
                math_run.insert(1 if math_run.find(qn("m:rPr")) is not None else 0, props)
            paragraph._p.append(equation)
            routes.append("omml")
        except RecursionError:
            run = paragraph.add_run(original)
            run.font.name = font_name
            run.font.size = Pt(font_size)
            if font_color is not None:
                run.font.color.rgb = font_color
            routes.append("latex-text")
        except UnsupportedLatex:
            if len(value) <= _MAX_PNG_LATEX_CHARS and _append_formula_image(paragraph, value, font_size, display):
                routes.append("image")
            else:
                run = paragraph.add_run(original)
                run.font.name = font_name
                run.font.size = Pt(font_size)
                if font_color is not None:
                    run.font.color.rgb = font_color
                routes.append("latex-text")
    return routes
