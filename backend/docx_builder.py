from __future__ import annotations
import io
import re
from pathlib import Path
from typing import TYPE_CHECKING

from bs4 import BeautifulSoup, NavigableString, Tag
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from word_math import append_mixed_text, contains_latex, protect_math_html, split_math_lines

if TYPE_CHECKING:
    from main import SesionAprendizajeRequest

_INVALID_XML_CHARS = re.compile(r'[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]')

_TCPR_ORDER = [
    qn('w:tcW'), qn('w:gridSpan'), qn('w:hMerge'), qn('w:vMerge'),
    qn('w:tcBorders'), qn('w:shd'), qn('w:noWrap'), qn('w:tcMar'),
    qn('w:textDirection'), qn('w:tcFitText'), qn('w:vAlign'), qn('w:hideMark'),
]


def sanitize_xml_text(text: str) -> str:
    """Elimina caracteres de control ilegales en XML 1.0 antes de escribir en DOCX."""
    if not text:
        return ""
    return _INVALID_XML_CHARS.sub("", str(text))


def _replace_tcpr_child(tcPr, element):
    tag = element.tag
    for existing in tcPr.findall(tag):
        tcPr.remove(existing)
    if tag not in _TCPR_ORDER:
        tcPr.append(element)
        return
    target_idx = _TCPR_ORDER.index(tag)
    for idx, child in enumerate(tcPr):
        if child.tag in _TCPR_ORDER and _TCPR_ORDER.index(child.tag) > target_idx:
            tcPr.insert(idx, element)
            return
    tcPr.append(element)


def set_cell_background(cell, hex_color: str):
    """Establece el color de fondo de una celda en Word sin duplicar w:shd."""
    shading_elm = OxmlElement('w:shd')
    shading_elm.set(qn('w:val'), 'clear')
    shading_elm.set(qn('w:color'), 'auto')
    shading_elm.set(qn('w:fill'), hex_color)
    _replace_tcpr_child(cell._tc.get_or_add_tcPr(), shading_elm)


def set_cell_margins(cell, top=120, bottom=120, left=180, right=180):
    """Establece márgenes internos (padding) de una celda en dxa (1 pt = 20 dxa) sin duplicar w:tcMar."""
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = OxmlElement('w:tcMar')
    for margin, val in [('top', top), ('bottom', bottom), ('left', left), ('right', right)]:
        node = OxmlElement(f'w:{margin}')
        node.set(qn('w:w'), str(val))
        node.set(qn('w:type'), 'dxa')
        tcMar.append(node)
    _replace_tcpr_child(tcPr, tcMar)


def add_table_borders(table, color='CBD5E1', sz='4'):
    """Agrega bordes delgados a toda la tabla."""
    tblPr = table._tbl.tblPr
    borders = tblPr.find(qn('w:tblBorders'))
    if borders is None:
        borders = OxmlElement('w:tblBorders')
        tblPr.append(borders)
    else:
        borders.clear()
    for border_name in ['top', 'left', 'bottom', 'right', 'insideH', 'insideV']:
        border = OxmlElement(f'w:{border_name}')
        border.set(qn('w:val'), 'single')
        border.set(qn('w:sz'), str(sz))
        border.set(qn('w:space'), '0')
        border.set(qn('w:color'), color)
        borders.append(border)


def add_table_borders_black(table, sz='4'):
    """Agrega bordes negros 0.5 pt (sz=4) iguales a la plantilla oficial de referencia."""
    add_table_borders(table, color='000000', sz=sz)


def set_table_col_widths_and_indent(table, widths_twip: list, indent_twip: int = -289):
    """
    Fuerza los anchos de columna a nivel XML (w:tblGrid + w:gridCol), la sangría izquierda
    (w:tblInd) y el ancho total de tabla (w:tblW). No aplica ``w:cantSplit`` globalmente:
    las filas extensas deben poder continuar en la página siguiente.
    """
    tbl = table._tbl
    tblPr = tbl.tblPr

    # 1. Configurar w:tblInd
    tblInd = tblPr.find(qn('w:tblInd'))
    if tblInd is None:
        tblInd = OxmlElement('w:tblInd')
        tblPr.append(tblInd)
    tblInd.set(qn('w:w'), str(int(indent_twip)))
    tblInd.set(qn('w:type'), 'dxa')

    # 2. Configurar w:tblW total
    total_w = sum(widths_twip)
    tblW = tblPr.find(qn('w:tblW'))
    if tblW is None:
        tblW = OxmlElement('w:tblW')
        tblPr.append(tblW)
    tblW.set(qn('w:w'), str(int(total_w)))
    tblW.set(qn('w:type'), 'dxa')

    # 3. Configurar w:tblGrid
    for old_grid in tbl.findall(qn('w:tblGrid')):
        tbl.remove(old_grid)
    tblGrid = OxmlElement('w:tblGrid')
    for w in widths_twip:
        gridCol = OxmlElement('w:gridCol')
        gridCol.set(qn('w:w'), str(int(w)))
        tblGrid.append(gridCol)
    tblPr.addnext(tblGrid)

    # 4. Configurar w:tcW en todas las celdas
    for row in tbl.findall(qn('w:tr')):
        # Word permite dividir las filas entre páginas por defecto. No añadir
        # w:cantSplit aquí evita huecos grandes y bloques aislados.
        tcs = row.findall(qn('w:tc'))
        col_idx = 0
        for tc in tcs:
            tcPr = tc.find(qn('w:tcPr'))
            if tcPr is None:
                tcPr = OxmlElement('w:tcPr')
                tc.insert(0, tcPr)
            gridSpan = tcPr.find(qn('w:gridSpan'))
            span_val = int(gridSpan.attrib.get(qn('w:val'), 1)) if gridSpan is not None else 1
            if col_idx < len(widths_twip):
                cell_w = sum(widths_twip[col_idx : col_idx + span_val])
                tcW = tcPr.find(qn('w:tcW'))
                if tcW is None:
                    tcW = OxmlElement('w:tcW')
                    tcPr.append(tcW)
                tcW.set(qn('w:w'), str(int(cell_w)))
                tcW.set(qn('w:type'), 'dxa')
            col_idx += span_val


def set_cell_text_white_bold(cell, text: str, font_size_pt: float = 9):
    """Escribe texto en blanco y negrita en la primera línea de una celda."""
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    # Limpiar párrafo
    for run in p.runs:
        run.text = ''
    run = p.add_run(text)
    run.bold = True
    run.font.size = Pt(font_size_pt)
    run.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)


def build_docx_from_html(html_content: str) -> io.BytesIO:
    """Parsea recursivamente la estructura HTML y construye un documento .docx nativo."""
    doc = Document()
    
    # Configuración de márgenes estándar
    for section in doc.sections:
        section.top_margin = Inches(1)
        section.bottom_margin = Inches(1)
        section.left_margin = Inches(1)
        section.right_margin = Inches(1)

    # Estilo Normal
    style_normal = doc.styles['Normal']
    style_normal.font.name = 'Arial'
    style_normal.font.size = Pt(10)
    style_normal.font.color.rgb = RGBColor(30, 41, 59) # Slate-800

    soup = BeautifulSoup(html_content, 'html.parser')

    # Eliminar katex-html para evitar texto duplicado
    for katex_html in soup.find_all(class_='katex-html'):
        katex_html.decompose()

    # Limpiar elementos interactivos del editor que no pertenecen al documento
    for selector in ['no-print', 'add-logo-placeholder', 'btn-remove-logo']:
        for el in soup.find_all(class_=selector):
            el.decompose()

    processed_tags = set()

    def add_runs_to_paragraph(paragraph, element, is_bold=False, is_italic=False):
        for child in element.children:
            if isinstance(child, NavigableString):
                text = str(child)
                if text:
                    run = paragraph.add_run(text)
                    if is_bold:
                        run.bold = True
                    if is_italic:
                        run.italic = True
            elif isinstance(child, Tag):
                if child.name == 'strong' or child.name == 'b':
                    add_runs_to_paragraph(paragraph, child, is_bold=True, is_italic=is_italic)
                elif child.name == 'em' or child.name == 'i':
                    add_runs_to_paragraph(paragraph, child, is_bold=is_bold, is_italic=True)
                elif child.name == 'span':
                    # Manejar estilos locales en spans si fuera necesario
                    add_runs_to_paragraph(paragraph, child, is_bold=is_bold, is_italic=is_italic)
                elif child.name == 'br':
                    paragraph.add_run('\n')
                else:
                    add_runs_to_paragraph(paragraph, child, is_bold=is_bold, is_italic=is_italic)

    def walk_tree(element):
        if element in processed_tags:
            return
        
        if isinstance(element, Tag):
            if element.name in ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']:
                p = doc.add_paragraph()
                p.paragraph_format.space_before = Pt(12)
                p.paragraph_format.space_after = Pt(6)
                p.paragraph_format.keep_with_next = True
                
                sz = 14 if element.name == 'h1' else 12
                run = p.add_run(element.get_text().strip())
                run.bold = True
                run.font.size = Pt(sz)
                processed_tags.add(element)
                
            elif element.name == 'p':
                p = doc.add_paragraph()
                p.paragraph_format.space_after = Pt(6)
                p.paragraph_format.line_spacing = 1.15
                add_runs_to_paragraph(p, element)
                processed_tags.add(element)
                
            elif element.name in ['ul', 'ol']:
                for li in element.find_all('li', recursive=False):
                    p = doc.add_paragraph(style='List Bullet' if element.name == 'ul' else 'List Number')
                    p.paragraph_format.space_after = Pt(3)
                    p.paragraph_format.line_spacing = 1.15
                    add_runs_to_paragraph(p, li)
                processed_tags.add(element)
                
            elif element.name == 'table':
                # Reconstruir la tabla HTML de manera exacta
                rows = element.find_all('tr')
                if not rows:
                    processed_tags.add(element)
                    return
                
                # Encontrar dimensiones
                max_cols = 0
                for row in rows:
                    cells = row.find_all(['td', 'th'])
                    max_cols = max(max_cols, len(cells))
                
                if max_cols == 0:
                    processed_tags.add(element)
                    return
                
                table = doc.add_table(rows=len(rows), cols=max_cols)
                table.autofit = True
                add_table_borders(table)
                
                for r_idx, row in enumerate(rows):
                    html_cells = row.find_all(['td', 'th'])
                    for c_idx, html_cell in enumerate(html_cells):
                        if c_idx >= max_cols:
                            continue
                        
                        cell = table.cell(r_idx, c_idx)
                        is_header = html_cell.name == 'th' or 'th' in html_cell.get('class', [])
                        
                        bg_color = "FFFFFF"
                        style_attr = html_cell.get('style', '')
                        class_attr = html_cell.get('class', [])

                        hex_match = re.search(r'background-color:\s*#([A-Fa-f0-9]{6})', style_attr)
                        if hex_match:
                            bg_color = hex_match.group(1).upper()
                        elif 'cell-peru' in class_attr:
                            bg_color = "C0392B"
                        elif 'cell-minedu' in class_attr:
                            bg_color = "2C3E50"

                        set_cell_background(cell, bg_color)
                        set_cell_margins(cell, top=100, bottom=100, left=140, right=140)

                        p = cell.paragraphs[0]
                        p.paragraph_format.space_after = Pt(2)
                        p.paragraph_format.line_spacing = 1.1

                        if is_header:
                            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                            run = p.add_run()
                            run.bold = True
                            if bg_color in ["C0392B", "2C3E50"]:
                                run.font.color.rgb = RGBColor(255, 255, 255)
                            else:
                                run.font.color.rgb = RGBColor(15, 23, 42)
                            add_runs_to_paragraph(p, html_cell)
                        else:
                            add_runs_to_paragraph(p, html_cell)
                
                processed_tags.add(element)
                
            else:
                for child in element.children:
                    walk_tree(child)
        else:
            # Es un string navegable suelto
            pass

    for child in soup.body.children if soup.body else soup.children:
        walk_tree(child)

    stream = io.BytesIO()
    doc.save(stream)
    stream.seek(0)
    return stream


def format_latex_to_unicode(text: str) -> str:
    """
    Traduce expresiones comunes de LaTeX a caracteres Unicode matemáticos para legibilidad en Word.
    """
    if not text:
        return ""
    text = sanitize_xml_text(text)
    # Las fórmulas delimitadas deben llegar intactas al escritor híbrido de
    # Word. Esta función queda como compatibilidad para comandos sueltos en
    # documentos legacy, pero ya no aplana $...$ ni $$...$$ a texto Unicode.
    if contains_latex(text):
        return text

    # ── Convertir tablas LaTeX \begin{array}...\end{array} a texto tabular ──
    def convert_latex_table(match):
        content = match.group(1)
        rows_raw = re.split(r'\\\\', content)
        rows = []
        for row_raw in rows_raw:
            row_raw = row_raw.strip()
            if not row_raw:
                continue
            cells_raw = row_raw.split('&')
            cells = [c.strip() for c in cells_raw]
            rows.append(cells)
        if not rows:
            return ''
        num_cols = max(len(r) for r in rows)
        col_widths = []
        for c in range(num_cols):
            w = max((len(r[c]) if c < len(r) else 0) for r in rows)
            col_widths.append(max(w, 4))
        lines = []
        sep = '─' * (sum(col_widths) + num_cols * 3 + 1)
        lines.append(sep)
        for r_idx, row in enumerate(rows):
            line_parts = []
            for c_idx in range(num_cols):
                cell_val = row[c_idx] if c_idx < len(row) else ''
                line_parts.append(cell_val.ljust(col_widths[c_idx]))
            lines.append('│ ' + ' │ '.join(line_parts) + ' │')
            if r_idx == 0:
                lines.append(sep)
        lines.append(sep)
        return '\n'.join(lines)

    text = re.sub(r'\\begin\{(?:array|tabular)\}(?:\{[^}]*\})?(.+?)\\end\{(?:array|tabular)\}', convert_latex_table, text, flags=re.DOTALL)

    replacements = {
        r'\pm': '±',
        r'\le': '≤',
        r'\ge': '≥',
        r'\neq': '≠',
        r'\times': '×',
        r'\div': '÷',
        r'\approx': '≈',
        r'\alpha': 'α',
        r'\beta': 'β',
        r'\gamma': 'γ',
        r'\theta': 'θ',
        r'\pi': 'π',
        r'\infty': '∞',
        r'\Delta': 'Δ',
        r'\Sigma': 'Σ',
        r'\rightarrow': '→',
        r'\leftarrow': '←',
        r'\leftrightarrow': '↔',
        r'\Rightarrow': '⇒',
        r'\Leftarrow': '⇐',
        r'\partial': '∂',
        r'\sqrt': '√',
        r'\cdot': '·',
        r'\text{o}': ' o ',
        r'\;': ' ',
        r'\:': ' ',
        r'\,': ' ',
        r'\!': '',
    }

    cleaned = text
    for key, val in sorted(replacements.items(), key=lambda item: len(item[0]), reverse=True):
        if key[-1].isalpha():
            cleaned = re.sub(re.escape(key) + r'(?![A-Za-z])', val, cleaned)
        else:
            cleaned = cleaned.replace(key, val)

    # Solo transformar superíndices/subíndices con llaves explícitas para no dañar URLs ni snake_case.
    supers = {'0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
              '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾', 'n': 'ⁿ', 'x': 'ˣ', 'y': 'ʸ', 'i': 'ⁱ'}

    def replace_super(match):
        val = match.group(1)
        return "".join(supers.get(c, c) for c in val)

    cleaned = re.sub(r'\^\{([0-9+\-xyn]+)\}', replace_super, cleaned)

    subs = {'0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
            '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎', 'n': 'ₙ', 'x': 'ₓ', 'y': 'ᵧ', 'i': 'ᵢ'}

    def replace_sub(match):
        val = match.group(1)
        return "".join(subs.get(c, c) for c in val)

    cleaned = re.sub(r'_\{([0-9+\-xyni]+)\}', replace_sub, cleaned)

    return cleaned


def preprocess_session_latex(session):
    """
    Recorre el modelo de la sesión y traduce todas las expresiones LaTeX de sus textos
    a caracteres Unicode matemáticos listos para la exportación a Word.
    """
    if not session:
        return
        
    # Metadatos
    if session.metadata:
        session.metadata.titulo = format_latex_to_unicode(session.metadata.titulo)
        session.metadata.institucion = format_latex_to_unicode(session.metadata.institucion)
        session.metadata.docente = format_latex_to_unicode(session.metadata.docente)
        session.metadata.area = format_latex_to_unicode(session.metadata.area)
        session.metadata.unidad = format_latex_to_unicode(session.metadata.unidad)
        
    # Propósitos
    if session.proposito:
        session.proposito.proposito_texto = format_latex_to_unicode(session.proposito.proposito_texto)
        session.proposito.conocimientos = format_latex_to_unicode(session.proposito.conocimientos)
        session.proposito.competencia = format_latex_to_unicode(session.proposito.competencia)
        session.proposito.estandar = format_latex_to_unicode(session.proposito.estandar)
        session.proposito.producto_evidencia = format_latex_to_unicode(session.proposito.producto_evidencia)
        session.proposito.instrumento = format_latex_to_unicode(session.proposito.instrumento)
        
        if session.proposito.capacidades:
            session.proposito.capacidades = [format_latex_to_unicode(c) for c in session.proposito.capacidades]
        if session.proposito.criterios:
            session.proposito.criterios = [format_latex_to_unicode(cr) for cr in session.proposito.criterios]

    # Competencias transversales
    if session.competencias_transversales:
        for ct in session.competencias_transversales:
            ct.titulo = format_latex_to_unicode(ct.titulo)
            if ct.desempenos:
                ct.desempenos = [format_latex_to_unicode(d) for d in ct.desempenos]

    # Enfoques transversales
    if session.enfoques_transversales:
        for et in session.enfoques_transversales:
            et.nombre = format_latex_to_unicode(et.nombre)
            et.valor = format_latex_to_unicode(et.valor)
            et.actitudes = format_latex_to_unicode(et.actitudes)

    # Recursos
    if session.recursos:
        session.recursos.enlaces = format_latex_to_unicode(session.recursos.enlaces)
        session.recursos.materiales = format_latex_to_unicode(session.recursos.materiales)
        session.recursos.refuerzo = format_latex_to_unicode(session.recursos.refuerzo)

    # Momentos
    if getattr(session, 'momentos', None):
        momentos = session.momentos
        # Inicio
        if getattr(momentos, 'inicio', None) and getattr(momentos.inicio, 'actividades', None):
            momentos.inicio.actividades = [format_latex_to_unicode(a) for a in momentos.inicio.actividades]
        # Desarrollo
        if getattr(momentos, 'desarrollo', None) and getattr(momentos.desarrollo, 'procesos', None):
            for proc in momentos.desarrollo.procesos:
                if getattr(proc, 'titulo', None):
                    proc.titulo = format_latex_to_unicode(proc.titulo)
                if getattr(proc, 'contenido', None):
                    proc.contenido = [format_latex_to_unicode(c) for c in proc.contenido]
        # Cierre
        if getattr(momentos, 'cierre', None):
            cierre = momentos.cierre
            if getattr(cierre, 'metacognicion', None):
                cierre.metacognicion = [format_latex_to_unicode(m) for m in cierre.metacognicion]
            if getattr(cierre, 'evaluacion', None):
                cierre.evaluacion = [format_latex_to_unicode(ev) for ev in cierre.evaluacion]
            if getattr(cierre, 'extension', None):
                cierre.extension = [format_latex_to_unicode(ex) for ex in cierre.extension]

    # Ficha de trabajo
    if getattr(session, 'ficha_trabajo', None):
        ficha = session.ficha_trabajo
        if getattr(ficha, 'titulo', None):
            ficha.titulo = format_latex_to_unicode(ficha.titulo)
        if getattr(ficha, 'indicaciones', None):
            ficha.indicaciones = format_latex_to_unicode(ficha.indicaciones)
        if getattr(ficha, 'actividades', None):
            ficha.actividades = format_latex_to_unicode(ficha.actividades)

    # Firmas (si existieran dinámicamente)
    if getattr(session, 'firmas', None):
        for f in session.firmas:
            if getattr(f, 'nombre', None):
                f.nombre = format_latex_to_unicode(f.nombre)
            if getattr(f, 'cargo', None):
                f.cargo = format_latex_to_unicode(f.cargo)


def append_html_to_cell_or_paragraph(container, html_text: str, default_font_size=9.5):
    """
    Parsea HTML básico y lo agrega de forma formateada al contenedor (párrafo o celda).
    Soporta: <strong>, <b>, <em>, <i>, <u>, <br>, <p>, <div>, <span>, <h1>-<h6>, <ul>, <ol>, <li>, <table>
    """
    if not html_text:
        return

    html_text = sanitize_xml_text(html_text).strip()
    if not html_text:
        return

    is_cell = hasattr(container, 'add_paragraph')
    max_depth = 40

    # Si no contiene HTML, procesar como texto plano respetando saltos de línea
    if not re.search(r'</?(strong|b|em|i|u|ul|ol|li|p|div|span|h[1-6]|table|tr|td|th|br)\b', html_text, re.IGNORECASE):
        lines = split_math_lines(html_text)
        first_p = (
            container.paragraphs[0]
            if (is_cell and len(container.paragraphs) == 1 and not container.paragraphs[0].text and not container.paragraphs[0].runs)
            else None
        )
        is_first_line = True
        for line in lines:
            line_str = line.strip()
            if not line_str and not is_first_line:
                continue
            if is_cell:
                p = first_p if (is_first_line and first_p is not None) else container.add_paragraph()
            else:
                p = container
                if not is_first_line:
                    p.add_run('\n')
            p.paragraph_format.line_spacing = 1.15
            p.paragraph_format.space_after = Pt(3)
            append_mixed_text(p, line, font_name='Arial', font_size=default_font_size)
            is_first_line = False
        return

    soup = BeautifulSoup(protect_math_html(html_text), 'html.parser')
    first_used = [False]

    def _new_block_p(current_p, space_after=4, space_before=None):
        if is_cell:
            if not first_used[0]:
                first_used[0] = True
                new_p = current_p
            else:
                new_p = container.add_paragraph()
        else:
            new_p = current_p
            if first_used[0] and (new_p.text or new_p.runs):
                new_p.add_run('\n')
            first_used[0] = True
        new_p.paragraph_format.line_spacing = 1.15
        new_p.paragraph_format.space_after = Pt(space_after)
        if space_before is not None:
            new_p.paragraph_format.space_before = Pt(space_before)
        return new_p

    def process_node(node, current_p, bold=False, italic=False, underline=False, depth=0):
        if depth > max_depth:
            return
        if isinstance(node, NavigableString):
            txt = sanitize_xml_text(str(node))
            if txt:
                txt_clean = txt.replace('\n', ' ').replace('\r', '')
                if txt_clean.strip() or txt == ' ':
                    first_used[0] = True
                    append_mixed_text(
                        current_p,
                        txt_clean,
                        font_name='Arial',
                        font_size=default_font_size,
                        bold=bold,
                        italic=italic,
                        underline=underline,
                    )
        elif isinstance(node, Tag):
            name = node.name.lower()
            node_bold = bold or (name in ('strong', 'b'))
            node_italic = italic or (name in ('em', 'i'))
            node_underline = underline or (name == 'u')

            if name in ('h1', 'h2', 'h3', 'h4', 'h5', 'h6'):
                new_p = _new_block_p(current_p, space_after=3, space_before=4)
                for child in node.children:
                    process_node(child, new_p, True, node_italic, node_underline, depth + 1)
            elif name in ('p', 'div'):
                new_p = _new_block_p(current_p, space_after=4)
                for child in node.children:
                    process_node(child, new_p, node_bold, node_italic, node_underline, depth + 1)
            elif name == 'br':
                first_used[0] = True
                current_p.add_run('\n')
            elif name in ('ul', 'ol'):
                is_ordered = (name == 'ol')
                li_index = 0
                for child in node.children:
                    if isinstance(child, Tag) and child.name.lower() == 'li':
                        li_index += 1
                        new_p = _new_block_p(current_p, space_after=3)
                        prefix = f"{li_index}. " if is_ordered else "\u25cf "
                        rb = new_p.add_run(prefix)
                        rb.font.name = 'Arial'
                        rb.font.size = Pt(default_font_size if is_ordered else max(7, default_font_size - 1))
                        rb.bold = is_ordered
                        if not is_ordered:
                            rb.font.color.rgb = RGBColor(41, 128, 185)
                        for li_child in child.children:
                            process_node(li_child, new_p, node_bold, node_italic, node_underline, depth + 1)
            elif name == 'li':
                new_p = _new_block_p(current_p, space_after=3)
                rb = new_p.add_run("\u25cf ")
                rb.font.name = 'Arial'
                rb.font.size = Pt(max(7, default_font_size - 1))
                rb.font.color.rgb = RGBColor(41, 128, 185)
                for child in node.children:
                    process_node(child, new_p, node_bold, node_italic, node_underline, depth + 1)
            elif name == 'table':
                rows = node.find_all('tr')
                if rows and hasattr(container, 'add_table'):
                    max_c = max((len(r.find_all(['td', 'th'])) for r in rows), default=0)
                    if max_c > 0:
                        nested_tbl = container.add_table(rows=len(rows), cols=max_c)
                        add_table_borders(nested_tbl)
                        for ri, tr in enumerate(rows):
                            cells = tr.find_all(['td', 'th'])
                            for ci, cell_el in enumerate(cells[:max_c]):
                                target_c = nested_tbl.cell(ri, ci)
                                set_cell_margins(target_c, top=40, bottom=40, left=60, right=60)
                                if cell_el.name.lower() == 'th':
                                    set_cell_background(target_c, 'F2F2F2')
                                append_html_to_cell_or_paragraph(target_c, cell_el.decode_contents(), default_font_size=max(7.5, default_font_size - 0.5))
                        first_used[0] = True
                else:
                    for tr in rows:
                        row_text = " | ".join(sanitize_xml_text(c.get_text(" ", strip=True)) for c in tr.find_all(['td', 'th']))
                        if row_text:
                            new_p = _new_block_p(current_p, space_after=2)
                            append_mixed_text(new_p, row_text, font_name='Arial', font_size=default_font_size, bold=node_bold)
            else:
                for child in node.children:
                    process_node(child, current_p, node_bold, node_italic, node_underline, depth + 1)

    if is_cell:
        if len(container.paragraphs) == 1 and not container.paragraphs[0].text and not container.paragraphs[0].runs:
            first_p = container.paragraphs[0]
        else:
            first_p = container.add_paragraph()
    else:
        first_p = container

    first_p.paragraph_format.line_spacing = 1.15
    first_p.paragraph_format.space_after = Pt(4)

    for child in soup.children:
        process_node(child, first_p)


def build_inicial_docx_layout(doc, session, PEACH, BLUE_HDR, YELLOW_HDR, GRAY_VAL, PEACH_MOM, GRAY_MOM, YELLOW_VAL, BULLET_COLORS, _hdr, _label, _val, _bullet_cell, add_table_borders_black, set_cell_margins, set_cell_background, _write_vertical_cell, _write_momento_cell):
    # 1. TÍTULO BAR
    t_tbl = doc.add_table(rows=1, cols=1)
    t_tbl.autofit = False
    add_table_borders_black(t_tbl, sz='4')
    set_cell_text_white_bold(t_tbl.cell(0, 0), "ANEXO 01: PLANIFICACIÓN DE LA ACTIVIDAD DE APRENDIZAJE", font_size_pt=10.5)
    set_cell_background(t_tbl.cell(0, 0), '2980B9')  # Azul Principal
    set_cell_margins(t_tbl.cell(0, 0), top=100, bottom=100, left=180, right=180)
    set_table_col_widths_and_indent(t_tbl, [10490], indent_twip=-289)

    doc.add_paragraph().paragraph_format.space_before = Pt(4)

    # 2. TABLA DATOS INFORMATIVOS (6 columnas)
    widths_di = [1600, 2500, 1600, 1600, 1300, 1890]  # total = 10490 twips
    di = doc.add_table(rows=3, cols=6)
    di.autofit = False
    add_table_borders_black(di, sz='4')

    def _di_label_inicial(cell, text):
        set_cell_background(cell, PEACH)
        set_cell_margins(cell, top=60, bottom=60, left=100, right=100)
        p = cell.paragraphs[0]
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        r = p.add_run(text.upper())
        r.bold = True
        r.font.size = Pt(8)
        r.font.color.rgb = RGBColor(30, 41, 59)

    def _di_val_inicial(cell, text, bold=False):
        set_cell_background(cell, GRAY_VAL)
        set_cell_margins(cell, top=60, bottom=60, left=100, right=100)
        p = cell.paragraphs[0]
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        r = p.add_run(text or "")
        r.bold = bold
        r.font.size = Pt(8.5)

    # Row 0: IE | [value] | Edad | [value]
    _di_label_inicial(di.cell(0, 0), "Institución Educativa")
    c_ie_val = di.cell(0, 1).merge(di.cell(0, 3))
    _di_val_inicial(c_ie_val, session.metadata.institucion or "I.E. N° 145 Sector 5 Amarilis")

    _di_label_inicial(di.cell(0, 4), "Edad de niños")
    _di_val_inicial(di.cell(0, 5), session.metadata.grado or "5 años")

    # Row 1: Practicante/Docente | [value] | Fecha | [value]
    _di_label_inicial(di.cell(1, 0), "Practicante / Docente")
    c_doc_val = di.cell(1, 1).merge(di.cell(1, 3))
    _di_val_inicial(c_doc_val, session.metadata.docente or "No especificado")

    _di_label_inicial(di.cell(1, 4), "Fecha")
    _di_val_inicial(di.cell(1, 5), session.metadata.fecha or "2026-07-16")

    # Row 2: Nombre de Actividad | [value] | Tiempo | [value]
    _di_label_inicial(di.cell(2, 0), "Nombre de Actividad")
    c_tit_val = di.cell(2, 1).merge(di.cell(2, 3))
    _di_val_inicial(c_tit_val, f"“{session.metadata.titulo}”" if session.metadata.titulo else "“Sin título”", bold=True)

    _di_label_inicial(di.cell(2, 4), "Tiempo aprox.")
    _di_val_inicial(di.cell(2, 5), session.metadata.duracion or "45 minutos")

    set_table_col_widths_and_indent(di, widths_di, indent_twip=-289)
    doc.add_paragraph().paragraph_format.space_before = Pt(4)

    # 3. PROPÓSITO DE APRENDIZAJE BOX
    p_tbl = doc.add_table(rows=1, cols=1)
    p_tbl.autofit = False
    add_table_borders_black(p_tbl, sz='4')

    cell_p = p_tbl.cell(0, 0)
    set_cell_background(cell_p, 'F8FAFC')
    set_cell_margins(cell_p, top=100, bottom=100, left=120, right=120)

    p_main = cell_p.paragraphs[0]
    p_main.paragraph_format.space_before = Pt(0)
    p_main.paragraph_format.space_after = Pt(0)
    r_prop_lbl = p_main.add_run("PROPÓSITO DE APRENDIZAJE: ")
    r_prop_lbl.bold = True
    r_prop_lbl.font.size = Pt(9)

    append_html_to_cell_or_paragraph(p_main, session.proposito.proposito_texto or "Que los niños exploren, descubran y comuniquen utilizando sus sentidos y materiales.", default_font_size=9)
    set_table_col_widths_and_indent(p_tbl, [10490], indent_twip=-289)

    doc.add_paragraph().paragraph_format.space_before = Pt(4)

    # 4. TABLA PROPÓSITOS DE APRENDIZAJE MATRIX
    pa_widths = [2200, 2800, 2000, 2190, 1300]  # total = 10490 twips
    pa = doc.add_table(rows=2, cols=5)
    pa.autofit = False
    add_table_borders_black(pa, sz='4')

    headers = [
        "Área / Competencia / Capacidades",
        "Estándar de Aprendizaje",
        "Desempeño del Grado",
        "Criterio de Evaluación",
        "Evidencia / Instrumento"
    ]
    for i, ht in enumerate(headers):
        _hdr(pa.cell(0, i), ht, bg=BLUE_HDR, sz=8.5)

    # Row 1 Values
    cell_c0 = pa.cell(1, 0)
    set_cell_background(cell_c0, 'FFFFFF')
    set_cell_margins(cell_c0, top=100, bottom=100, left=100, right=100)

    p_area = cell_c0.paragraphs[0]
    p_area.paragraph_format.space_before = Pt(0)
    p_area.paragraph_format.space_after = Pt(2)
    r_area = p_area.add_run(f"ÁREA: {(session.metadata.area or 'Educación Física').upper()}")
    r_area.bold = True
    r_area.font.size = Pt(8)
    r_area.font.color.rgb = RGBColor(192, 57, 43)  # Rojo

    p_comp = cell_c0.add_paragraph()
    p_comp.paragraph_format.space_after = Pt(4)
    r_comp = p_comp.add_run(f"“{session.proposito.competencia or 'Se desenvuelve de manera autónoma a través de su motricidad'}”")
    r_comp.bold = True
    r_comp.font.size = Pt(8)

    p_div = cell_c0.add_paragraph()
    p_div.paragraph_format.space_after = Pt(4)
    p_div.add_run("-----------------------------").font.size = Pt(7)

    p_cap_lbl = cell_c0.add_paragraph()
    p_cap_lbl.paragraph_format.space_after = Pt(2)
    r_cap_lbl = p_cap_lbl.add_run("CAPACIDADES:")
    r_cap_lbl.bold = True
    r_cap_lbl.font.size = Pt(7.5)

    for cap in (session.proposito.capacidades or []):
        p_cap = cell_c0.add_paragraph()
        p_cap.paragraph_format.space_after = Pt(2)
        rb = p_cap.add_run(u"\u25cb ")  # Círculo vacío
        rb.font.size = Pt(7.5)
        p_cap.add_run(cap).font.size = Pt(7.5)

    # Cell 1: Estándar
    cell_c1 = pa.cell(1, 1)
    set_cell_background(cell_c1, 'FFFFFF')
    set_cell_margins(cell_c1, top=100, bottom=100, left=100, right=100)
    append_html_to_cell_or_paragraph(cell_c1, session.proposito.estandar or "", default_font_size=8)

    # Cell 2: Desempeño
    cell_c2 = pa.cell(1, 2)
    set_cell_background(cell_c2, 'FFFFFF')
    set_cell_margins(cell_c2, top=100, bottom=100, left=100, right=100)
    append_html_to_cell_or_paragraph(cell_c2, session.proposito.desempeno or "", default_font_size=8)

    # Cell 3: Criterios
    cell_c3 = pa.cell(1, 3)
    set_cell_background(cell_c3, 'FFFFFF')
    set_cell_margins(cell_c3, top=100, bottom=100, left=100, right=100)
    for crit in (session.proposito.criterios or []):
        p_crit = cell_c3.add_paragraph()
        p_crit.paragraph_format.space_after = Pt(3)
        rb = p_crit.add_run(u"\u25aa ")
        rb.font.size = Pt(7.5)
        rb.font.color.rgb = RGBColor(127, 140, 141)
        append_html_to_cell_or_paragraph(p_crit, crit, default_font_size=8)

    # Cell 4: Evidencia / Instrumento
    cell_c4 = pa.cell(1, 4)
    set_cell_background(cell_c4, 'FFFFFF')
    set_cell_margins(cell_c4, top=100, bottom=100, left=100, right=100)

    p_ev_lbl = cell_c4.paragraphs[0]
    p_ev_lbl.paragraph_format.space_before = Pt(0)
    p_ev_lbl.paragraph_format.space_after = Pt(2)
    r_ev_lbl = p_ev_lbl.add_run("Evidencia:")
    r_ev_lbl.bold = True
    r_ev_lbl.font.size = Pt(8)

    append_html_to_cell_or_paragraph(cell_c4, session.proposito.producto_evidencia or "", default_font_size=8)

    p_inst_lbl = cell_c4.add_paragraph()
    p_inst_lbl.paragraph_format.space_before = Pt(6)
    p_inst_lbl.paragraph_format.space_after = Pt(2)
    r_inst_lbl = p_inst_lbl.add_run("Instrumento:")
    r_inst_lbl.bold = True
    r_inst_lbl.font.size = Pt(8)

    p_inst_val = cell_c4.add_paragraph()
    p_inst_val.paragraph_format.space_before = Pt(0)
    p_inst_val.add_run(session.proposito.instrumento or "Lista de Cotejo").font.size = Pt(8)

    set_table_col_widths_and_indent(pa, pa_widths, indent_twip=-289)
    doc.add_paragraph().paragraph_format.space_before = Pt(4)

    # 5. RECURSOS Y MATERIALES
    p_rec = doc.add_paragraph()
    p_rec.paragraph_format.line_spacing = 1.15
    p_rec.paragraph_format.space_after = Pt(4)
    r_rec_lbl = p_rec.add_run("Recursos y Materiales: ")
    r_rec_lbl.bold = True
    r_rec_lbl.font.size = Pt(9.5)
    append_html_to_cell_or_paragraph(p_rec, session.recursos.materiales or "Material de sectores, fichas, colores, crayones, hojas bond.", default_font_size=9.5)

    doc.add_paragraph().paragraph_format.space_before = Pt(4)

    # 6. TABLA SECUENCIAL DE MOMENTOS (3 COLUMNAS)
    mt_widths = [2700, 7190, 600]  # total = 10490 twips
    mt = doc.add_table(rows=4, cols=3)
    mt.autofit = False
    add_table_borders_black(mt, sz='4')

    _hdr(mt.cell(0, 0), "MOMENTOS", bg=BLUE_HDR, sz=9.5)
    _hdr(mt.cell(0, 1), "ESTRATEGÍAS PEDAGÓGICAS / PROCESOS DIDÁCTICOS", bg=BLUE_HDR, sz=9.5)
    _hdr(mt.cell(0, 2), "EVALUACIÓN", bg=BLUE_HDR, sz=9.5)

    # Merge vertical EVALUACIÓN column
    mt.cell(1, 2).merge(mt.cell(2, 2)).merge(mt.cell(3, 2))
    _write_vertical_cell(mt.cell(1, 2), "EVALUACION")

    # Row 1: INICIO
    _write_momento_cell(mt.cell(1, 0), "INICIO",
        "• Motivación / Asamblea\n• Saberes Previos\n• Problematización\n• Propósito y acuerdos",
        session.momentos.inicio.tiempo_total or "15")

    cell_ini = mt.cell(1, 1)
    set_cell_margins(cell_ini, top=120, bottom=120, left=140, right=140)
    cell_ini.text = ""
    for act in (session.momentos.inicio.actividades or []):
        append_html_to_cell_or_paragraph(cell_ini, act, default_font_size=9.5)

    # Row 2: DESARROLLO
    _write_momento_cell(mt.cell(2, 0), "DESARROLLO",
        "Gestión del Acompañamiento en el Desarrollo de Competencias\n(Vivenciación, manipulación concreta, representación gráfica/plástica y verbalización)",
        session.momentos.desarrollo.tiempo_total or "20")

    cell_des = mt.cell(2, 1)
    set_cell_margins(cell_des, top=120, bottom=120, left=140, right=140)
    cell_des.text = ""

    p_title = cell_des.paragraphs[0]
    p_title.paragraph_format.space_before = Pt(0)
    p_title.paragraph_format.space_after = Pt(6)
    r_title = p_title.add_run("GESTIÓN Y ACOMPAÑAMIENTO (PROCESOS DIDÁCTICOS VIVENCIALES)")
    r_title.bold = True
    r_title.font.size = Pt(9.5)
    r_title.font.color.rgb = RGBColor(192, 57, 43)  # Rojo

    procs = session.momentos.desarrollo.procesos
    if procs:
        for proc in procs:
            p_proc = cell_des.add_paragraph()
            p_proc.paragraph_format.space_before = Pt(4)
            p_proc.paragraph_format.space_after = Pt(2)
            r_proc = p_proc.add_run(proc.titulo.upper())
            r_proc.bold = True
            r_proc.font.size = Pt(9.5)
            r_proc.font.color.rgb = RGBColor(44, 62, 80)

            for par in proc.contenido:
                append_html_to_cell_or_paragraph(cell_des, par, default_font_size=9.5)
    else:
        append_html_to_cell_or_paragraph(cell_des, "Gestión y acompañamiento del desarrollo de competencias...", default_font_size=9.5)

    # Row 3: CIERRE
    _write_momento_cell(mt.cell(3, 0), "CIERRE",
        "• Asamblea Final\n• Metacognición\n• Felicitación",
        session.momentos.cierre.tiempo_total or "10")

    cell_cie = mt.cell(3, 1)
    set_cell_margins(cell_cie, top=120, bottom=120, left=140, right=140)
    cell_cie.text = ""

    cierre = session.momentos.cierre
    cierre_has_content = bool(cierre.metacognicion or cierre.evaluacion or cierre.extension)

    if cierre.metacognicion:
        p_m = cell_cie.paragraphs[0]
        p_m.paragraph_format.space_before = Pt(0)
        p_m.paragraph_format.space_after = Pt(2)
        r_m = p_m.add_run("Asamblea de Metacognición:")
        r_m.bold = True
        r_m.font.size = Pt(9.5)
        for m in cierre.metacognicion:
            p_item = cell_cie.add_paragraph()
            p_item.paragraph_format.space_after = Pt(2)
            rb = p_item.add_run(u"\u25cf ")
            rb.font.size = Pt(8.5)
            rb.font.color.rgb = RGBColor(41, 128, 185)
            append_html_to_cell_or_paragraph(p_item, m, default_font_size=9.5)

    if cierre.evaluacion:
        p_e = cell_cie.add_paragraph()
        p_e.paragraph_format.space_before = Pt(6)
        p_e.paragraph_format.space_after = Pt(2)
        r_e = p_e.add_run("Evaluación Formativa:")
        r_e.bold = True
        r_e.font.size = Pt(9.5)
        for ev in cierre.evaluacion:
            p_item = cell_cie.add_paragraph()
            p_item.paragraph_format.space_after = Pt(2)
            rb = p_item.add_run(u"\u25cf ")
            rb.font.size = Pt(8.5)
            rb.font.color.rgb = RGBColor(41, 128, 185)
            append_html_to_cell_or_paragraph(p_item, ev, default_font_size=9.5)

    if not cierre_has_content:
        append_html_to_cell_or_paragraph(cell_cie, "• <strong>Asamblea de Metacognición:</strong> ¿A qué jugamos hoy? ¿Qué descubrimos? ¿Cómo nos sentimos?<br>• <strong>Evaluación formativa:</strong> Felicitación colectiva por el trabajo y orden del aula.", default_font_size=9.5)

    set_table_col_widths_and_indent(mt, mt_widths, indent_twip=-289)


def build_docx_from_json(session: SesionAprendizajeRequest) -> io.BytesIO:
    # Preprocesar LaTeX a Unicode para asegurar compatibilidad matemática y estética en Word
    preprocess_session_latex(session)
    
    doc = Document()
    
    # Margenes exactos A4 y A4 page size
    for s in doc.sections:
        s.page_width = Inches(8.27)
        s.page_height = Inches(11.69)
        s.top_margin = Inches(0.1)
        s.bottom_margin = Inches(0.1)
        s.left_margin = Inches(0.75)
        s.right_margin = Inches(0.75)

    # Estilo Normal
    style_normal = doc.styles['Normal']
    style_normal.font.name = 'Arial'
    style_normal.font.size = Pt(10)
    style_normal.font.color.rgb = RGBColor(30, 41, 59)

    # Colores exactos de la plantilla XML
    PEACH = 'F7CAAC'
    BLUE_HDR = 'BDD6EE'
    YELLOW_HDR = 'FFE599'
    GRAY_VAL = 'F2F2F2'
    PEACH_MOM = 'FBE5D5'
    GRAY_MOM = 'EDEDED'
    YELLOW_VAL = 'FFF2CC'
    BULLET_COLORS = ['2980B9', 'C0392B', '27AE60', '8E44AD', '16A085']

    def _label(cell, text):
        set_cell_background(cell, PEACH)
        set_cell_margins(cell, top=60, bottom=60, left=100, right=100)
        p = cell.paragraphs[0]
        p.paragraph_format.line_spacing = 1.1
        r = p.add_run(text)
        r.bold = True
        r.font.size = Pt(9)

    def _val(cell, text):
        set_cell_background(cell, GRAY_VAL)
        set_cell_margins(cell, top=60, bottom=60, left=100, right=100)
        p = cell.paragraphs[0]
        p.paragraph_format.line_spacing = 1.1
        p.add_run(text or "").font.size = Pt(9)

    def _hdr(cell, text, bg=BLUE_HDR, sz=9):
        set_cell_background(cell, bg)
        set_cell_margins(cell, top=80, bottom=80, left=120, right=120)
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p.add_run(text)
        r.bold = True
        r.font.size = Pt(sz)

    def _bullet_cell(cell, items):
        set_cell_margins(cell, top=80, bottom=80, left=120, right=120)
        cell.text = ""
        for i, item in enumerate(items):
            p = cell.add_paragraph()
            p.paragraph_format.space_after = Pt(2)
            bc = BULLET_COLORS[i % len(BULLET_COLORS)]
            rb = p.add_run(u"\u25cf ")
            rb.font.size = Pt(9)
            rb.font.color.rgb = RGBColor(int(bc[0:2], 16), int(bc[2:4], 16), int(bc[4:6], 16))
            append_html_to_cell_or_paragraph(p, item, default_font_size=9)

    def make_vertical_text(text: str) -> str:
        # Stack characters vertically separated by double newlines to match template
        return "\n" + "\n\n".join(list(text)) + "\n"

    def _write_momento_cell(cell, nombre, sub_bullets, tiempo):
        set_cell_background(cell, GRAY_MOM)
        set_cell_margins(cell, top=120, bottom=120, left=140, right=140)
        p_main = cell.paragraphs[0]
        rm = p_main.add_run(nombre)
        rm.bold = True
        rm.font.size = Pt(10)
        if sub_bullets:
            p_sub = cell.add_paragraph()
            p_sub.paragraph_format.space_before = Pt(4)
            rs = p_sub.add_run(sub_bullets)
            rs.font.size = Pt(8)
            rs.font.color.rgb = RGBColor(71, 85, 105)
        if tiempo:
            p_t = cell.add_paragraph()
            p_t.paragraph_format.space_before = Pt(6)
            rt = p_t.add_run(u"\u23f1 TIEMPO: " + tiempo + " min")
            rt.bold = True
            rt.font.size = Pt(8.5)
            rt.font.color.rgb = RGBColor(192, 57, 43)

    def _write_vertical_cell(cell, txt):
        set_cell_background(cell, PEACH_MOM)
        set_cell_margins(cell, top=120, bottom=120, left=40, right=40)
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.line_spacing = 1.0
        p.paragraph_format.space_after = Pt(0)
        r = p.add_run(make_vertical_text(txt))
        r.bold = True
        r.font.size = Pt(8.5)
        r.font.color.rgb = RGBColor(120, 60, 20) # Cafe oscuro / oxidado

    # ===============================================================
    # CABECERA INSTITUCIONAL EN EL HEADER NATIVO (TODAS LAS PÁGINAS)
    # ===============================================================
    section = doc.sections[0]
    section.different_first_page_header_footer = False
    header = section.header
    header.is_linked_to_previous = False

    # Cargar logo genérico local de la marca (assets/logo.png) para ambos lados
    logo_left_stream = None
    logo_right_stream = None
    try:
        logo_path = Path(__file__).resolve().parent.parent / "assets" / "logo.png"
        if logo_path.exists():
            with open(logo_path, "rb") as f:
                logo_bytes = f.read()
                logo_left_stream = io.BytesIO(logo_bytes)
                logo_right_stream = io.BytesIO(logo_bytes)
    except Exception as e:
        print(f"[WARN] No se pudo cargar logo genérico local: {e}")

    # Preparar textos institucionales dinámicos
    dre_txt = (session.metadata.dre or "DRE").strip()
    ugel_txt = (session.metadata.ugel or "UGEL").strip()
    ie_txt = (session.metadata.institucion or "").strip()
    # Línea institucional central: «IE - DRE - UGEL»
    partes_ie = [p for p in [ie_txt, dre_txt, ugel_txt] if p]
    linea_ie = " - ".join(partes_ie) if partes_ie else "Institución Educativa"

    # Un solo párrafo centrado con el logo de la marca (Space Lab)
    p_logo = header.add_paragraph()
    p_logo.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_logo.paragraph_format.space_before = Pt(0)
    p_logo.paragraph_format.space_after = Pt(4)

    if logo_left_stream:
        try:
            run_logo = p_logo.add_run()
            run_logo.add_picture(logo_left_stream, height=Inches(0.55))
        except Exception:
            run_lbl = p_logo.add_run("🚀 Space Lab")
            run_lbl.bold = True
            run_lbl.font.size = Pt(11)
            run_lbl.font.color.rgb = RGBColor(56, 189, 248)
    else:
        run_lbl = p_logo.add_run("🚀 Space Lab")
        run_lbl.bold = True
        run_lbl.font.size = Pt(11)
        run_lbl.font.color.rgb = RGBColor(56, 189, 248)

    # Línea divisoria inferior de 1.5 pt
    p_div = header.add_paragraph()
    p_div.paragraph_format.space_before = Pt(3)
    p_div.paragraph_format.space_after = Pt(6)
    pBrd = OxmlElement('w:pBrd')
    bottom_border = OxmlElement('w:bottom')
    bottom_border.set(qn('w:val'), 'single')
    bottom_border.set(qn('w:sz'), '12')  # 1.5 pt
    bottom_border.set(qn('w:space'), '1')
    bottom_border.set(qn('w:color'), '334155')  # Slate 700
    pBrd.append(bottom_border)
    p_div._p.get_or_add_pPr().append(pBrd)

    # ===============================================================
    # INICIO DEL BODY: DETECTAR Y RENDERIZAR LAYOUTS ESPECÍFICOS
    # ===============================================================
    is_inicial = (session.metadata.nivel or '').upper().strip() in ('INICIAL', 'EDUCACION INICIAL', 'EDUCACIÓN INICIAL', 'JARDIN', 'JARDÍN')
    if is_inicial:
        build_inicial_docx_layout(doc, session, PEACH, BLUE_HDR, YELLOW_HDR, GRAY_VAL, PEACH_MOM, GRAY_MOM, YELLOW_VAL, BULLET_COLORS, _hdr, _label, _val, _bullet_cell, add_table_borders_black, set_cell_margins, set_cell_background, _write_vertical_cell, _write_momento_cell)
        
        # 1. Juego Libre en los Sectores
        jls = getattr(session, 'juego_libre_sectores', None)
        if jls:
            doc.add_paragraph().paragraph_format.space_before = Pt(8)
            jls_header = doc.add_table(rows=1, cols=1)
            jls_header.autofit = False
            jls_header.rows[0].cells[0].width = Inches(6.77)
            add_table_borders_black(jls_header)
            set_cell_text_white_bold(jls_header.cell(0, 0), "JUEGO LIBRE EN LOS SECTORES", font_size_pt=10)
            set_cell_background(jls_header.cell(0, 0), '27AE60') # Verde
            set_cell_margins(jls_header.cell(0, 0), top=100, bottom=100, left=180, right=180)

            jls_steps = [
                ("1. PLANIFICACIÓN", jls.planificacion or "Los niños y niñas eligen libremente el sector donde desean jugar."),
                ("2. ORGANIZACIÓN", jls.organizacion or "Se agrupan según el sector elegido y distribuyen roles."),
                ("3. EJECUCIÓN", jls.ejecucion or "Los niños juegan libremente mientras la docente acompaña y media."),
                ("4. ORDEN", jls.orden or "A la señal, los niños guardan los materiales con una canción motivadora."),
                ("5. SOCIALIZACIÓN", jls.socializacion or "Los niños cuentan lo que hicieron en su sector y qué aprendieron."),
                ("6. REPRESENTACIÓN", jls.representacion or "Los niños dibujan, modelan o dramatizan lo vivido en el juego.")
            ]

            jls_tbl = doc.add_table(rows=len(jls_steps), cols=2)
            jls_tbl.autofit = False
            add_table_borders_black(jls_tbl)

            for ri, (label, content) in enumerate(jls_steps):
                # Columna etiqueta
                set_cell_background(jls_tbl.cell(ri, 0), 'D5F5E3')
                set_cell_margins(jls_tbl.cell(ri, 0), top=80, bottom=80, left=120, right=120)
                p_lbl = jls_tbl.cell(ri, 0).paragraphs[0]
                r_lbl = p_lbl.add_run(label)
                r_lbl.bold = True
                r_lbl.font.size = Pt(8.5)
                r_lbl.font.color.rgb = RGBColor(30, 41, 59)

                # Columna contenido
                set_cell_background(jls_tbl.cell(ri, 1), 'F2F2F2')
                set_cell_margins(jls_tbl.cell(ri, 1), top=80, bottom=80, left=120, right=120)
                append_html_to_cell_or_paragraph(jls_tbl.cell(ri, 1), content, default_font_size=8.5)

            anchos_jls = [Inches(1.8), Inches(4.97)]
            for row in jls_tbl.rows:
                for ci, cell in enumerate(row.cells):
                    cell.width = anchos_jls[ci]

            doc.add_paragraph().paragraph_format.space_before = Pt(4)

        # 2. Firmas de la sesión
        doc.add_paragraph().paragraph_format.space_before = Pt(40)
        ft = doc.add_table(rows=1, cols=2)
        ft.autofit = True
        for cell in ft.rows[0].cells:
            tcPr = cell._tc.get_or_add_tcPr()
            tcB = OxmlElement('w:tcBorders')
            for edge in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
                b = OxmlElement(f'w:{edge}')
                b.set(qn('w:val'), 'nil')
                tcB.append(b)
            tcPr.append(tcB)
        pfd = ft.cell(0, 0).paragraphs[0]
        pfd.alignment = WD_ALIGN_PARAGRAPH.CENTER
        pfd.add_run("_______________________________\n").bold = True
        rnd = pfd.add_run((session.metadata.docente or "Docente de la Sesion") + "\n")
        rnd.bold = True
        rnd.font.size = Pt(9.5)
        rcd = pfd.add_run("Docente de la Sesion")
        rcd.font.size = Pt(8.5)

        pfs = ft.cell(0, 1).paragraphs[0]
        pfs.alignment = WD_ALIGN_PARAGRAPH.CENTER
        pfs.add_run("_______________________________\n").bold = True
        rns = pfs.add_run((session.metadata.director or "Director de la I.E.") + "\n")
        rns.bold = True
        rns.font.size = Pt(9.5)
        rcs = pfs.add_run("Director de la I.E.")
        rcs.font.size = Pt(8.5)

        # 3. Ficha de Trabajo (si se solicita)
        if session.ficha_trabajo and session.ficha_trabajo.titulo:
            doc.add_page_break()
            
            f_sec = doc.add_section()
            f_sec.top_margin = Inches(0.8)
            f_sec.bottom_margin = Inches(0.8)
            f_sec.left_margin = Inches(0.8)
            f_sec.right_margin = Inches(0.8)

            ft_tbl = doc.add_table(rows=1, cols=1)
            ft_tbl.autofit = False
            ft_tbl.rows[0].cells[0].width = Inches(6.67)
            add_table_borders_black(ft_tbl)
            set_cell_text_white_bold(ft_tbl.cell(0, 0), "FICHA DE TRABAJO DE APRENDIZAJE INDEPENDIENTE", font_size_pt=11.5)
            set_cell_background(ft_tbl.cell(0, 0), '2980B9')
            set_cell_margins(ft_tbl.cell(0, 0), top=120, bottom=120, left=180, right=180)

            doc.add_paragraph().paragraph_format.space_before = Pt(10)

            stud_tbl = doc.add_table(rows=1, cols=2)
            stud_tbl.autofit = False
            add_table_borders(stud_tbl, color='CBD5E1', sz='4')
            
            set_cell_margins(stud_tbl.cell(0, 0), top=80, bottom=80, left=120, right=120)
            p_st1 = stud_tbl.cell(0, 0).paragraphs[0]
            r_st1 = p_st1.add_run("Estudiante: __________________________________________________")
            r_st1.bold = True
            r_st1.font.size = Pt(9.5)
            
            set_cell_margins(stud_tbl.cell(0, 1), top=80, bottom=80, left=120, right=120)
            p_st2 = stud_tbl.cell(0, 1).paragraphs[0]
            p_st2.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            r_st2 = p_st2.add_run("Grado y Sección: ________________")
            r_st2.bold = True
            r_st2.font.size = Pt(9.5)

            for row in stud_tbl.rows:
                row.cells[0].width = Inches(4.5)
                row.cells[1].width = Inches(2.17)

            doc.add_paragraph().paragraph_format.space_before = Pt(8)

            p_ft_t = doc.add_paragraph()
            p_ft_t.paragraph_format.space_after = Pt(4)
            rf_t = p_ft_t.add_run("Actividad: " + session.ficha_trabajo.titulo.upper())
            rf_t.bold = True
            rf_t.font.size = Pt(12)
            rf_t.font.color.rgb = RGBColor(41, 128, 185)

            if session.ficha_trabajo.indicaciones:
                p_ft_ind = doc.add_paragraph()
                p_ft_ind.paragraph_format.space_after = Pt(12)
                p_ft_ind.paragraph_format.line_spacing = 1.15
                p_ft_ind.add_run("Indicaciones: ").bold = True
                p_ft_ind.runs[0].font.size = Pt(9.5)
                p_ft_ind.add_run(session.ficha_trabajo.indicaciones).font.size = Pt(9.5)
                p_ft_ind.runs[1].font.italic = True

            act_html = session.ficha_trabajo.actividades or ""
            soup_act = BeautifulSoup(act_html, 'html.parser')
            
            def add_act_element(element, is_bold=False, is_italic=False):
                if isinstance(element, Tag):
                    if element.name in ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']:
                        p = doc.add_paragraph()
                        p.paragraph_format.space_before = Pt(10)
                        p.paragraph_format.space_after = Pt(4)
                        r = p.add_run(element.get_text().strip())
                        r.bold = True
                        r.font.size = Pt(11)
                    elif element.name == 'p':
                        p = doc.add_paragraph()
                        p.paragraph_format.space_after = Pt(6)
                        p.paragraph_format.line_spacing = 1.15
                        append_html_to_cell_or_paragraph(p, str(element), default_font_size=9.5)
                    elif element.name == 'ul':
                        for li in element.find_all('li', recursive=False):
                            p = doc.add_paragraph()
                            p.paragraph_format.space_after = Pt(3)
                            p.paragraph_format.line_spacing = 1.15
                            rb = p.add_run(u"\u25cf ")
                            rb.font.size = Pt(8.5)
                            rb.font.color.rgb = RGBColor(41, 128, 185)
                            append_html_to_cell_or_paragraph(p, str(li), default_font_size=9.5)
                    elif element.name == 'ol':
                        for idx_li, li in enumerate(element.find_all('li', recursive=False)):
                            p = doc.add_paragraph()
                            p.paragraph_format.space_after = Pt(3)
                            p.paragraph_format.line_spacing = 1.15
                            p.add_run(f"{idx_li+1}. ").bold = True
                            append_html_to_cell_or_paragraph(p, str(li), default_font_size=9.5)
                    elif element.name == 'table':
                        rows = element.find_all('tr')
                        if rows:
                            max_c = max(len(r.find_all(['td', 'th'])) for r in rows)
                            if max_c > 0:
                                tbl = doc.add_table(rows=len(rows), cols=max_c)
                                tbl.autofit = True
                                add_table_borders(tbl)
                                for ri, row in enumerate(rows):
                                    cells = row.find_all(['td', 'th'])
                                    for ci, cell_h in enumerate(cells):
                                        if ci < max_c:
                                            c = tbl.cell(ri, ci)
                                            set_cell_margins(c, top=80, bottom=80, left=100, right=100)
                                            p_cell = c.paragraphs[0]
                                            p_cell.paragraph_format.space_after = Pt(0)
                                            p_cell.paragraph_format.line_spacing = 1.1
                                            if cell_h.name == 'th':
                                                set_cell_background(c, 'F2F2F2')
                                                append_html_to_cell_or_paragraph(p_cell, f"<strong>{cell_h.get_text()}</strong>")
                                            else:
                                                append_html_to_cell_or_paragraph(p_cell, str(cell_h))
                    else:
                        for child in element.children:
                            add_act_element(child, is_bold, is_italic)

            for child in soup_act.children:
                add_act_element(child)

        # 4. Tabla Lista de Cotejo (si se incluyen alumnos)
        alumnos = session.alumnos
        criterios = session.proposito.criterios
        if alumnos and len(alumnos) > 0 and len(criterios) > 0:
            doc.add_page_break()
            
            lc_sec = doc.add_section()
            lc_sec.page_width = Inches(11.69)
            lc_sec.page_height = Inches(8.27)
            lc_sec.top_margin = Inches(0.6)
            lc_sec.bottom_margin = Inches(0.6)
            lc_sec.left_margin = Inches(0.6)
            lc_sec.right_margin = Inches(0.6)
            
            lc_tbl = doc.add_table(rows=1, cols=1)
            lc_tbl.autofit = False
            lc_tbl.rows[0].cells[0].width = Inches(10.49)
            add_table_borders_black(lc_tbl)
            set_cell_text_white_bold(lc_tbl.cell(0, 0), "LISTA DE COTEJO DE EVALUACION FORMATIVA", font_size_pt=12)
            set_cell_background(lc_tbl.cell(0, 0), '2C3E50')
            set_cell_margins(lc_tbl.cell(0, 0), top=120, bottom=120, left=180, right=180)

            doc.add_paragraph().paragraph_format.space_before = Pt(8)

            lch_tbl = doc.add_table(rows=1, cols=4)
            lch_tbl.autofit = False
            add_table_borders_black(lch_tbl)
            
            set_cell_background(lch_tbl.cell(0, 0), PEACH)
            set_cell_margins(lch_tbl.cell(0, 0), top=80, bottom=80, left=120, right=120)
            lch_tbl.cell(0, 0).paragraphs[0].add_run("IE / Area").bold = True
            lch_tbl.cell(0, 0).paragraphs[0].runs[0].font.size = Pt(8.5)

            set_cell_background(lch_tbl.cell(0, 1), GRAY_VAL)
            set_cell_margins(lch_tbl.cell(0, 1), top=80, bottom=80, left=120, right=120)
            lch_tbl.cell(0, 1).paragraphs[0].add_run(f"{session.metadata.institucion or 'IE'} / {session.metadata.area or 'Matematica'}")

            set_cell_background(lch_tbl.cell(0, 2), PEACH)
            set_cell_margins(lch_tbl.cell(0, 2), top=80, bottom=80, left=120, right=120)
            lch_tbl.cell(0, 2).paragraphs[0].add_run("Grado / Seccion").bold = True
            lch_tbl.cell(0, 2).paragraphs[0].runs[0].font.size = Pt(8.5)

            set_cell_background(lch_tbl.cell(0, 3), GRAY_VAL)
            set_cell_margins(lch_tbl.cell(0, 3), top=80, bottom=80, left=120, right=120)
            lch_tbl.cell(0, 3).paragraphs[0].add_run(f"{session.metadata.grado or ''} \"{session.metadata.seccion or ''}\"")

            for row in lch_tbl.rows:
                row.cells[0].width = Inches(1.5)
                row.cells[1].width = Inches(4.5)
                row.cells[2].width = Inches(1.5)
                row.cells[3].width = Inches(2.99)

            doc.add_paragraph().paragraph_format.space_before = Pt(8)

            num_cols = 2 + len(criterios) * 2
            lct = doc.add_table(rows=2 + len(alumnos), cols=num_cols)
            lct.autofit = False
            add_table_borders_black(lct)

            lct.cell(0, 0).merge(lct.cell(1, 0))
            lct.cell(0, 1).merge(lct.cell(1, 1))

            for ci, crit in enumerate(criterios):
                sc = 2 + ci * 2
                lct.cell(0, sc).merge(lct.cell(0, sc + 1))
                lct.cell(0, sc).paragraphs[0].text = f"Criterio {ci + 1}: {crit}"
                lct.cell(1, sc).paragraphs[0].text = "SI"
                lct.cell(1, sc + 1).paragraphs[0].text = "NO"

            CRIT_COLORS   = ['D9E1F2', 'FADBD8', 'D5F5E3', 'FCF3CF', 'FDE8D8', 'E8DAEF']
            SUBCRIT_COLORS = ['BDD7EE', 'FADBD8', 'A9DFBF', 'F9E79F', 'FAD7A0', 'D7BDE2']

            def _lcfmt(cell, width_in, font_size_pt, bold=False, ctr=False, bg=None):
                cell.width = Inches(width_in)
                set_cell_margins(cell, top=60, bottom=60, left=60, right=60)
                if bg:
                    set_cell_background(cell, bg)
                p = cell.paragraphs[0]
                p.paragraph_format.space_after = Pt(0)
                p.paragraph_format.line_spacing = 1.0
                if ctr:
                    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                for run in p.runs:
                    run.bold = bold
                    run.font.size = Pt(font_size_pt)

            _lcfmt(lct.cell(0, 0), 0.35, 8.5, bold=True, ctr=True, bg='FFF2CC')
            _lcfmt(lct.cell(0, 1), 2.2,  8.5, bold=True, ctr=False, bg='FFF2CC')
            for ci, crit in enumerate(criterios):
                sc = 2 + ci * 2
                _lcfmt(lct.cell(0, sc),     0.7,  7.5, bold=True, ctr=True, bg=CRIT_COLORS[ci % len(CRIT_COLORS)])
                _lcfmt(lct.cell(1, sc),     0.35, 8,   bold=True, ctr=True, bg=SUBCRIT_COLORS[ci % len(SUBCRIT_COLORS)])
                _lcfmt(lct.cell(1, sc + 1), 0.35, 8,   bold=True, ctr=True, bg=SUBCRIT_COLORS[ci % len(SUBCRIT_COLORS)])
            for ri, stud in enumerate(alumnos):
                rn = 2 + ri
                lct.cell(rn, 0).text = str(ri + 1)
                lct.cell(rn, 1).text = "" if stud.startswith("Estudiante ") else stud
                _lcfmt(lct.cell(rn, 0), 0.35, 8.5, bold=True,  ctr=True)
                _lcfmt(lct.cell(rn, 1), 2.2,  8.5, bold=False, ctr=False)
                for ci in range(len(criterios)):
                    sc = 2 + ci * 2
                    _lcfmt(lct.cell(rn, sc),     0.35, 8, ctr=True)
                    _lcfmt(lct.cell(rn, sc + 1), 0.35, 8, ctr=True)

        stream = io.BytesIO()
        doc.save(stream)
        stream.seek(0)
        return stream

    # ===============================================================
    # TABLA 0: DATOS INFORMATIVOS (13 columnas, 3 filas - Plantilla Oficial)
    # ===============================================================
    _DI_TWIPS = [1221, 622, 391, 601, 1134, 850, 851, 568, 142, 1275, 426, 1134, 1274]  # sum = 10489 twips
    di = doc.add_table(rows=3, cols=13)
    di.autofit = False
    add_table_borders_black(di, sz='4')

    # Fila 0: IE (c0-gS3) | [inst] (c3-gS4) | Nivel (c7-gS2) | [nivel] (c9-gS4)
    c_ie_lbl = di.cell(0, 0).merge(di.cell(0, 2))
    _label(c_ie_lbl, "Institución Educativa")
    c_ie_val = di.cell(0, 3).merge(di.cell(0, 6))
    _val(c_ie_val, session.metadata.institucion or "I.E.")

    c_nv_lbl = di.cell(0, 7).merge(di.cell(0, 8))
    _label(c_nv_lbl, "Nivel")
    c_nv_val = di.cell(0, 9).merge(di.cell(0, 12))
    _val(c_nv_val, session.metadata.nivel or "SECUNDARIA")

    # Fila 1: Docente (c0) | [doc] (c1-gS6) | Área (c7-gS2) | [area] (c9-gS2) | Unidad (c11) | [unidad] (c12)
    _label(di.cell(1, 0), "Docente")
    c_doc_val = di.cell(1, 1).merge(di.cell(1, 6))
    _val(c_doc_val, session.metadata.docente or "")

    c_ar_lbl = di.cell(1, 7).merge(di.cell(1, 8))
    _label(c_ar_lbl, "Área")
    c_ar_val = di.cell(1, 9).merge(di.cell(1, 10))
    _val(c_ar_val, session.metadata.area or "")

    _label(di.cell(1, 11), "Unidad/ Proyecto")
    _val(di.cell(1, 12), session.metadata.unidad or "")

    # Fila 2: Grado (c0) | [grado] (c1) | Sección (c2-gS2) | [sec] (c4) | Fecha (c5) | [fecha] (c6-gS2) | Duración (c8-gS2) | [dur] (c10-gS3)
    _label(di.cell(2, 0), "Grado")
    _val(di.cell(2, 1), session.metadata.grado or "")

    c_sec_lbl = di.cell(2, 2).merge(di.cell(2, 3))
    _label(c_sec_lbl, "Sección")
    _val(di.cell(2, 4), session.metadata.seccion or "")

    _label(di.cell(2, 5), "Fecha")
    c_fec_val = di.cell(2, 6).merge(di.cell(2, 7))
    _val(c_fec_val, session.metadata.fecha or "")

    c_dur_lbl = di.cell(2, 8).merge(di.cell(2, 9))
    _label(c_dur_lbl, "Duración (minutos)")
    c_dur_val = di.cell(2, 10).merge(di.cell(2, 12))
    _val(c_dur_val, session.metadata.duracion or "90 min")

    set_table_col_widths_and_indent(di, _DI_TWIPS, indent_twip=-289)
    doc.add_paragraph().paragraph_format.space_before = Pt(4)

    # ===============================================================
    # TABLA 1: TÍTULO DE SESIÓN, PROPÓSITO Y CONOCIMIENTOS (1 columna, 6 filas)
    # ===============================================================
    _T1_TWIPS = [10490]
    pc = doc.add_table(rows=6, cols=1)
    pc.autofit = False
    add_table_borders_black(pc, sz='4')

    _hdr(pc.cell(0, 0), "TÍTULO DE LA SESIÓN", bg=BLUE_HDR, sz=9.5)

    cell_tit = pc.cell(1, 0)
    set_cell_background(cell_tit, 'FFFFFF')
    set_cell_margins(cell_tit, top=80, bottom=80, left=120, right=120)
    p_tit = cell_tit.paragraphs[0]
    p_tit.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_tit.paragraph_format.space_before = Pt(0)
    p_tit.paragraph_format.space_after = Pt(0)
    p_tit.paragraph_format.line_spacing = 1.1
    r_tit = p_tit.add_run(session.metadata.titulo or "Título de la sesión de aprendizaje")
    r_tit.bold = True
    r_tit.font.size = Pt(10.5)
    r_tit.font.color.rgb = RGBColor(192, 57, 43)

    _hdr(pc.cell(2, 0), "PROPÓSITO DE LA SESIÓN", bg=BLUE_HDR, sz=9.5)

    cell_prop = pc.cell(3, 0)
    set_cell_background(cell_prop, 'FFFFFF')
    set_cell_margins(cell_prop, top=80, bottom=80, left=120, right=120)
    p_prop = cell_prop.paragraphs[0]
    p_prop.paragraph_format.space_before = Pt(0)
    p_prop.paragraph_format.space_after = Pt(0)
    p_prop.paragraph_format.line_spacing = 1.15
    append_html_to_cell_or_paragraph(p_prop, session.proposito.proposito_texto or "No especificado", default_font_size=9.5)

    _hdr(pc.cell(4, 0), "CONOCIMIENTOS", bg=YELLOW_HDR, sz=9.5)

    cell_con = pc.cell(5, 0)
    set_cell_background(cell_con, 'FFFFFF')
    set_cell_margins(cell_con, top=80, bottom=80, left=120, right=120)
    p_con = cell_con.paragraphs[0]
    p_con.paragraph_format.space_before = Pt(0)
    p_con.paragraph_format.space_after = Pt(0)
    p_con.paragraph_format.line_spacing = 1.15
    append_html_to_cell_or_paragraph(p_con, session.proposito.conocimientos or "No especificado", default_font_size=9.5)

    set_table_col_widths_and_indent(pc, _T1_TWIPS, indent_twip=-289)
    doc.add_paragraph().paragraph_format.space_before = Pt(4)

    # ===============================================================
    # TABLA 2: PROPÓSITOS DE APRENDIZAJE (5 columnas, 6 filas)
    # ===============================================================
    _PA_TWIPS = [1702, 2410, 3543, 1418, 1417]  # sum = 10490 twips
    pa = doc.add_table(rows=6, cols=5)
    pa.autofit = False
    add_table_borders_black(pa, sz='4')

    c_hdr = pa.cell(0, 0).merge(pa.cell(0, 4))
    _hdr(c_hdr, "PROPÓSITOS DE APRENDIZAJE", bg=BLUE_HDR, sz=10)

    c_comp = pa.cell(1, 0).merge(pa.cell(1, 4))
    set_cell_background(c_comp, 'FFFFFF')
    set_cell_margins(c_comp, top=80, bottom=80, left=140, right=140)
    p_comp = c_comp.paragraphs[0]
    p_comp.paragraph_format.space_before = Pt(0)
    p_comp.paragraph_format.space_after = Pt(0)
    p_comp.paragraph_format.line_spacing = 1.15
    rc1 = p_comp.add_run("Competencia: ")
    rc1.bold = True
    rc1.font.size = Pt(9.5)
    rc2 = p_comp.add_run(session.proposito.competencia or "No especificada")
    rc2.font.size = Pt(9.5)

    c_est = pa.cell(2, 0).merge(pa.cell(2, 4))
    set_cell_background(c_est, 'FFFFFF')
    set_cell_margins(c_est, top=80, bottom=80, left=140, right=140)
    p_est = c_est.paragraphs[0]
    p_est.paragraph_format.space_before = Pt(0)
    p_est.paragraph_format.space_after = Pt(0)
    p_est.paragraph_format.line_spacing = 1.15
    re1 = p_est.add_run("Estándar de aprendizaje: ")
    re1.bold = True
    re1.font.size = Pt(9.5)
    re2 = p_est.add_run(session.proposito.estandar or "No especificado")
    re2.font.size = Pt(9.5)

    headers_pa = ["COMPETENCIAS", "CAPACIDADES", "CRITERIOS DE EVALUACION", "PRODUCTO / EVIDENCIA", "INSTRUMENTOS DE EVALUACIÓN"]
    for i, ht in enumerate(headers_pa):
        _hdr(pa.cell(3, i), ht, bg=BLUE_HDR, sz=8.0)

    c_comp_v = pa.cell(4, 0).merge(pa.cell(5, 0))
    set_cell_background(c_comp_v, 'FFFFFF')
    set_cell_margins(c_comp_v, top=100, bottom=100, left=100, right=100)
    p_cv = c_comp_v.paragraphs[0]
    p_cv.paragraph_format.space_before = Pt(0)
    p_cv.paragraph_format.space_after = Pt(0)
    p_cv.paragraph_format.line_spacing = 1.1
    p_cv.add_run(session.proposito.competencia or "No especificada").font.size = Pt(8.5)

    _bullet_cell(pa.cell(4, 1), session.proposito.capacidades)
    _bullet_cell(pa.cell(4, 2), session.proposito.criterios)

    c_ev = pa.cell(4, 3)
    set_cell_background(c_ev, 'FFFFFF')
    set_cell_margins(c_ev, top=100, bottom=100, left=100, right=100)
    p_ev = c_ev.paragraphs[0]
    p_ev.paragraph_format.space_before = Pt(0)
    p_ev.paragraph_format.space_after = Pt(0)
    p_ev.paragraph_format.line_spacing = 1.1
    p_ev.add_run(session.proposito.producto_evidencia or "No especificado").font.size = Pt(8.5)

    c_ins_v = pa.cell(4, 4).merge(pa.cell(5, 4))
    set_cell_background(c_ins_v, GRAY_VAL)
    set_cell_margins(c_ins_v, top=100, bottom=100, left=100, right=100)
    p_iv = c_ins_v.paragraphs[0]
    p_iv.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_iv.paragraph_format.space_before = Pt(0)
    p_iv.paragraph_format.space_after = Pt(0)
    p_iv.paragraph_format.line_spacing = 1.1
    ri_v = p_iv.add_run(session.proposito.instrumento or "Lista de Cotejo")
    ri_v.bold = True
    ri_v.font.size = Pt(8.5)

    set_cell_margins(pa.cell(5, 1), top=40, bottom=40, left=40, right=40)
    set_cell_margins(pa.cell(5, 2), top=40, bottom=40, left=40, right=40)
    set_cell_margins(pa.cell(5, 3), top=40, bottom=40, left=40, right=40)

    set_table_col_widths_and_indent(pa, _PA_TWIPS, indent_twip=-289)
    doc.add_paragraph().paragraph_format.space_before = Pt(4)

    # ===============================================================
    # TABLA 3: COMPETENCIAS TRANSVERSALES (2 columnas)
    # ===============================================================
    _CT_TWIPS = [3403, 7087]  # sum = 10490 twips
    cts = session.competencias_transversales
    n_ct = len(cts) if cts else 2
    ct_tbl = doc.add_table(rows=1 + n_ct, cols=2)
    ct_tbl.autofit = False
    add_table_borders_black(ct_tbl, sz='4')

    _hdr(ct_tbl.cell(0, 0), "COMPETENCIAS TRANSVERSALES", bg=YELLOW_HDR, sz=9)
    _hdr(ct_tbl.cell(0, 1), "CRITERIOS DE EVALUACION", bg=YELLOW_HDR, sz=9)

    if cts:
        for ci, ct in enumerate(cts):
            rn = 1 + ci
            set_cell_background(ct_tbl.cell(rn, 0), GRAY_VAL)
            set_cell_margins(ct_tbl.cell(rn, 0), top=80, bottom=80, left=120, right=120)
            p_ct = ct_tbl.cell(rn, 0).paragraphs[0]
            p_ct.paragraph_format.space_before = Pt(0)
            p_ct.paragraph_format.space_after = Pt(0)
            p_ct.paragraph_format.line_spacing = 1.1
            p_ct.add_run(ct.titulo or "Competencia Transversal").font.size = Pt(8.5)
            _bullet_cell(ct_tbl.cell(rn, 1), ct.desempenos if ct.desempenos else ["No especificado"])
    else:
        defaults_ct = [
            ("Gestiona su aprendizaje de manera autonoma", [
                "Define metas de aprendizaje para alcanzar sus objetivos pedagógicos.",
                "Organiza acciones estrategicas para alcanzar sus metas de aprendizaje.",
                "Monitorea y ajusta su desempeno durante el proceso de aprendizaje."
            ]),
            ("Se desenvuelve en los entornos virtuales generados por las TIC", [
                "Personaliza entornos virtuales segun sus necesidades de indagacion.",
                "Gestiona informacion del entorno virtual de manera segura.",
                "Interactua en entornos virtuales y crea objetos virtuales."
            ])
        ]
        for ci, (title, items) in enumerate(defaults_ct):
            rn = 1 + ci
            set_cell_background(ct_tbl.cell(rn, 0), GRAY_VAL)
            set_cell_margins(ct_tbl.cell(rn, 0), top=80, bottom=80, left=120, right=120)
            p_ct = ct_tbl.cell(rn, 0).paragraphs[0]
            p_ct.paragraph_format.space_before = Pt(0)
            p_ct.paragraph_format.space_after = Pt(0)
            p_ct.paragraph_format.line_spacing = 1.1
            p_ct.add_run(title).font.size = Pt(8.5)
            _bullet_cell(ct_tbl.cell(rn, 1), items)

    set_table_col_widths_and_indent(ct_tbl, _CT_TWIPS, indent_twip=-289)
    doc.add_paragraph().paragraph_format.space_before = Pt(4)

    # ===============================================================
    # TABLA 4: ENFOQUES TRANSVERSALES (3 columnas)
    # ===============================================================
    _ET_TWIPS = [2269, 1559, 6662]  # sum = 10490 twips
    enfoques = session.enfoques_transversales
    n_enf = len(enfoques) if enfoques else 2
    et_tbl = doc.add_table(rows=1 + n_enf, cols=3)
    et_tbl.autofit = False
    add_table_borders_black(et_tbl, sz='4')

    headers_et = ["Enfoque(s) transversal(es)", "Valores", "Actitudes o acciones observables"]
    for i, ht in enumerate(headers_et):
        _hdr(et_tbl.cell(0, i), ht, bg=YELLOW_HDR, sz=9)

    if enfoques:
        for ci, et in enumerate(enfoques):
            rn = 1 + ci
            set_cell_background(et_tbl.cell(rn, 0), GRAY_VAL)
            set_cell_margins(et_tbl.cell(rn, 0), top=80, bottom=80, left=120, right=120)
            p_e0 = et_tbl.cell(rn, 0).paragraphs[0]
            p_e0.paragraph_format.space_before = Pt(0)
            p_e0.paragraph_format.space_after = Pt(0)
            p_e0.paragraph_format.line_spacing = 1.1
            p_e0.add_run(et.nombre or "Enfoque Transversal").font.size = Pt(8.5)

            set_cell_background(et_tbl.cell(rn, 1), YELLOW_VAL)
            set_cell_margins(et_tbl.cell(rn, 1), top=80, bottom=80, left=120, right=120)
            p_e1 = et_tbl.cell(rn, 1).paragraphs[0]
            p_e1.paragraph_format.space_before = Pt(0)
            p_e1.paragraph_format.space_after = Pt(0)
            p_e1.paragraph_format.line_spacing = 1.1
            p_e1.add_run(et.valor or "No especificado").font.size = Pt(8.5)

            set_cell_background(et_tbl.cell(rn, 2), YELLOW_VAL)
            set_cell_margins(et_tbl.cell(rn, 2), top=80, bottom=80, left=120, right=120)
            p_e2 = et_tbl.cell(rn, 2).paragraphs[0]
            p_e2.paragraph_format.space_before = Pt(0)
            p_e2.paragraph_format.space_after = Pt(0)
            p_e2.paragraph_format.line_spacing = 1.1
            p_e2.add_run(et.actitudes or "No especificadas").font.size = Pt(8.5)
    else:
        defaults_et = [
            ("Enfoque Ambiental", "Justicia y solidaridad", "Reduce el uso de materiales desechables, reutilizando cuadernos, hojas y envases cuando sea posible durante las actividades del aula."),
            ("Enfoque Busqueda de la Excelencia", "Equidad y Justicia", "Dialoga con tus compañeros para resolver desacuerdos y escucha con atencion.")
        ]
        for ci, (name, val, act) in enumerate(defaults_et):
            rn = 1 + ci
            set_cell_background(et_tbl.cell(rn, 0), GRAY_VAL)
            set_cell_margins(et_tbl.cell(rn, 0), top=80, bottom=80, left=120, right=120)
            p_e0 = et_tbl.cell(rn, 0).paragraphs[0]
            p_e0.paragraph_format.space_before = Pt(0)
            p_e0.paragraph_format.space_after = Pt(0)
            p_e0.paragraph_format.line_spacing = 1.1
            p_e0.add_run(name).font.size = Pt(8.5)

            set_cell_background(et_tbl.cell(rn, 1), YELLOW_VAL)
            set_cell_margins(et_tbl.cell(rn, 1), top=80, bottom=80, left=120, right=120)
            p_e1 = et_tbl.cell(rn, 1).paragraphs[0]
            p_e1.paragraph_format.space_before = Pt(0)
            p_e1.paragraph_format.space_after = Pt(0)
            p_e1.paragraph_format.line_spacing = 1.1
            p_e1.add_run(val).font.size = Pt(8.5)

            set_cell_background(et_tbl.cell(rn, 2), YELLOW_VAL)
            set_cell_margins(et_tbl.cell(rn, 2), top=80, bottom=80, left=120, right=120)
            p_e2 = et_tbl.cell(rn, 2).paragraphs[0]
            p_e2.paragraph_format.space_before = Pt(0)
            p_e2.paragraph_format.space_after = Pt(0)
            p_e2.paragraph_format.line_spacing = 1.1
            p_e2.add_run(act).font.size = Pt(8.5)

    set_table_col_widths_and_indent(et_tbl, _ET_TWIPS, indent_twip=-289)
    doc.add_paragraph().paragraph_format.space_before = Pt(4)

    # ===============================================================
    # TABLA 5: RECURSOS Y MATERIALES (2 columnas, 4 filas)
    # ===============================================================
    _REC_TWIPS = [3403, 7087]  # sum = 10490 twips
    rec = doc.add_table(rows=4, cols=2)
    rec.autofit = False
    add_table_borders_black(rec, sz='4')

    _hdr(rec.cell(0, 0), "Páginas de: Texto de, otros textos de consulta/ Enlace web, etc.", bg=YELLOW_HDR, sz=8.5)
    set_cell_background(rec.cell(0, 1), GRAY_VAL)
    set_cell_margins(rec.cell(0, 1), top=80, bottom=80, left=120, right=120)
    p_r0 = rec.cell(0, 1).paragraphs[0]
    p_r0.paragraph_format.space_before = Pt(0)
    p_r0.paragraph_format.space_after = Pt(0)
    p_r0.paragraph_format.line_spacing = 1.1
    p_r0.add_run((getattr(session.recursos, 'enlaces', None) or "https://www.perueduca.pe/#/home/materiales-educativos")).font.size = Pt(8.5)

    _hdr(rec.cell(1, 0), "", bg=YELLOW_HDR, sz=8.5)
    set_cell_background(rec.cell(1, 1), GRAY_VAL)
    set_cell_margins(rec.cell(1, 1), top=40, bottom=40, left=120, right=120)

    _hdr(rec.cell(2, 0), "Materiales y recursos", bg=PEACH_MOM, sz=8.5)
    set_cell_background(rec.cell(2, 1), GRAY_VAL)
    set_cell_margins(rec.cell(2, 1), top=80, bottom=80, left=120, right=120)
    p_r2 = rec.cell(2, 1).paragraphs[0]
    p_r2.paragraph_format.space_before = Pt(0)
    p_r2.paragraph_format.space_after = Pt(0)
    p_r2.paragraph_format.line_spacing = 1.1
    p_r2.add_run((getattr(session.recursos, 'materiales', None) or "Ficha de actividades N° 01-02")).font.size = Pt(8.5)

    _hdr(rec.cell(3, 0), "Actividades de Refuerzo Escolar (N° ficha y Título)", bg=YELLOW_HDR, sz=8.5)
    set_cell_background(rec.cell(3, 1), GRAY_VAL)
    set_cell_margins(rec.cell(3, 1), top=80, bottom=80, left=120, right=120)
    p_r3 = rec.cell(3, 1).paragraphs[0]
    p_r3.paragraph_format.space_before = Pt(0)
    p_r3.paragraph_format.space_after = Pt(0)
    p_r3.paragraph_format.line_spacing = 1.1
    p_r3.add_run((getattr(session.recursos, 'refuerzo', None) or "No especificado")).font.size = Pt(8.5)

    set_table_col_widths_and_indent(rec, _REC_TWIPS, indent_twip=-289)
    doc.add_paragraph().paragraph_format.space_before = Pt(4)

    # ===============================================================
    # TABLA 6: SECUENCIAL DE MOMENTOS DE LA SESIÓN (4 columnas - Plantilla Oficial)
    # ===============================================================
    _MOM_TWIPS = [1702, 283, 8080, 425]  # sum = 10490 twips
    if getattr(session, 'momentos', None):
        procs = session.momentos.desarrollo.procesos if getattr(session.momentos, 'desarrollo', None) and getattr(session.momentos.desarrollo, 'procesos', None) else []
        n_proc = len(procs) if procs else 1
        n_rows = 1 + 1 + n_proc + 1

        mt = doc.add_table(rows=n_rows, cols=4)
        mt.autofit = False
        add_table_borders_black(mt, sz='4')

        _hdr(mt.cell(0, 0), "MOMENTOS DE LA SESIÓN", bg=YELLOW_HDR, sz=9.5)
        cell_est_hdr = mt.cell(0, 1).merge(mt.cell(0, 3))
        _hdr(cell_est_hdr, "ESTRATEGIAS / ACTIVIDADES", bg=YELLOW_HDR, sz=9.5)

        # Fila 1: INICIO
        _write_momento_cell(mt.cell(1, 0), "INICIO:",
            "Saberes Previos\nProblematización\nPropósito y organización",
            session.momentos.inicio.tiempo_total or "")
        _write_vertical_cell(mt.cell(1, 1), "MOTIVACION")
        _write_vertical_cell(mt.cell(1, 3), "EVALUACION")

        cell_ini = mt.cell(1, 2)
        set_cell_background(cell_ini, 'FFFFFF')
        set_cell_margins(cell_ini, top=100, bottom=100, left=140, right=140)
        cell_ini.text = ""
        for act in (session.momentos.inicio.actividades or []):
            append_html_to_cell_or_paragraph(cell_ini, act, default_font_size=9.5)

        # Filas 2 a 2+n_proc-1: DESARROLLO
        _write_momento_cell(mt.cell(2, 0), "DESARROLLO:",
            "Gestión y Acompañamiento del Desarrollo de las Competencias\n(Procesos didácticos del Área)",
            session.momentos.desarrollo.tiempo_total or "")
        _write_vertical_cell(mt.cell(2, 1), "MOTIVACION")
        _write_vertical_cell(mt.cell(2, 3), "EVALUACION")

        for idx in range(n_proc):
            rn = 2 + idx
            cell_des = mt.cell(rn, 2)
            set_cell_background(cell_des, 'FFFFFF')
            set_cell_margins(cell_des, top=100, bottom=100, left=140, right=140)
            cell_des.text = ""
            if procs:
                proc = procs[idx]
                ppt = cell_des.add_paragraph()
                ppt.paragraph_format.space_before = Pt(2)
                ppt.paragraph_format.space_after = Pt(4)
                rpt = ppt.add_run(proc.titulo.upper())
                rpt.bold = True
                rpt.font.size = Pt(9.5)
                rpt.font.color.rgb = RGBColor(192, 57, 43)
                for par in proc.contenido:
                    append_html_to_cell_or_paragraph(cell_des, par, default_font_size=9.5)
            else:
                append_html_to_cell_or_paragraph(cell_des, "Gestión y Acompañamiento del Desarrollo de Competencias...", default_font_size=9.5)

            if idx > 0:
                _write_vertical_cell(mt.cell(rn, 1), "MOTIVACION")
                _write_vertical_cell(mt.cell(rn, 3), "EVALUACION")

        if n_proc > 1:
            mt.cell(2, 0).merge(mt.cell(2 + n_proc - 1, 0))
            mt.cell(2, 1).merge(mt.cell(2 + n_proc - 1, 1))
            mt.cell(2, 3).merge(mt.cell(2 + n_proc - 1, 3))

        # Fila CIERRE
        rc = n_rows - 1
        _write_momento_cell(mt.cell(rc, 0), "CIERRE:",
            "Evaluación (Reflexión sobre lo aprendido)\nAcciones de reforzamiento o indagación",
            session.momentos.cierre.tiempo_total or "")
        _write_vertical_cell(mt.cell(rc, 1), "MOTIVACION")
        _write_vertical_cell(mt.cell(rc, 3), "EVALUACION")

        cell_cie = mt.cell(rc, 2)
        set_cell_background(cell_cie, 'FFFFFF')
        set_cell_margins(cell_cie, top=100, bottom=100, left=140, right=140)
        cell_cie.text = ""

        cierre = session.momentos.cierre
        cierre_has_content = bool(cierre.metacognicion or cierre.evaluacion or cierre.extension)

        if cierre.metacognicion:
            plbl = cell_cie.add_paragraph()
            rlbl = plbl.add_run("Metacognición:")
            rlbl.bold = True
            rlbl.font.size = Pt(9.5)
            for m in cierre.metacognicion:
                p = cell_cie.add_paragraph()
                p.paragraph_format.space_after = Pt(2)
                rb = p.add_run(u"\u25cf ")
                rb.font.size = Pt(8.5)
                rb.font.color.rgb = RGBColor(41, 128, 185)
                append_html_to_cell_or_paragraph(p, m, default_font_size=9.5)
        if cierre.evaluacion:
            plbl = cell_cie.add_paragraph()
            plbl.paragraph_format.space_before = Pt(4)
            rlbl = plbl.add_run("Evaluación formativa:")
            rlbl.bold = True
            rlbl.font.size = Pt(9.5)
            for ev in cierre.evaluacion:
                p = cell_cie.add_paragraph()
                p.paragraph_format.space_after = Pt(2)
                rb = p.add_run(u"\u25cf ")
                rb.font.size = Pt(8.5)
                rb.font.color.rgb = RGBColor(41, 128, 185)
                append_html_to_cell_or_paragraph(p, ev, default_font_size=9.5)
        if cierre.extension:
            plbl = cell_cie.add_paragraph()
            plbl.paragraph_format.space_before = Pt(4)
            rlbl = plbl.add_run("Extensión para casa:")
            rlbl.bold = True
            rlbl.font.size = Pt(9.5)
            for ext in cierre.extension:
                p = cell_cie.add_paragraph()
                p.paragraph_format.space_after = Pt(2)
                rb = p.add_run(u"\u25cf ")
                rb.font.size = Pt(8.5)
                rb.font.color.rgb = RGBColor(41, 128, 185)
                append_html_to_cell_or_paragraph(p, ext, default_font_size=9.5)

        if not cierre_has_content:
            default_sections = [
                ("Metacognición:", [
                    "¿Qué aprendimos hoy? ¿Cómo lo aprendimos? ¿Para qué nos sirve?",
                    "¿Qué fue lo más difícil? ¿Cómo lo superamos?"
                ]),
                ("Evaluación formativa:", [
                    "Revisión de los criterios de evaluación con los estudiantes.",
                    "Retroalimentación sobre el desempeño de la sesión."
                ]),
                ("Extensión para casa:", [
                    "Actividad de refuerzo o aplicación a nuevas situaciones.",
                    "Resolución de ejercicios complementarios."
                ]),
            ]
            for lbl, items in default_sections:
                plbl = cell_cie.add_paragraph()
                plbl.paragraph_format.space_before = Pt(4)
                rlbl = plbl.add_run(lbl)
                rlbl.bold = True
                rlbl.font.size = Pt(9.5)
                for item in items:
                    p = cell_cie.add_paragraph()
                    p.paragraph_format.space_after = Pt(2)
                    rb = p.add_run(u"\u25cf ")
                    rb.font.size = Pt(8.5)
                    rb.font.color.rgb = RGBColor(41, 128, 185)
                    append_html_to_cell_or_paragraph(p, item, default_font_size=9.5)

        set_table_col_widths_and_indent(mt, _MOM_TWIPS, indent_twip=-289)

    # ===============================================================
    # FIRMAS DE LA SESION
    # ===============================================================
    doc.add_paragraph().paragraph_format.space_before = Pt(40)
    ft = doc.add_table(rows=1, cols=2)
    ft.autofit = True
    for cell in ft.rows[0].cells:
        tcPr = cell._tc.get_or_add_tcPr()
        tcB = OxmlElement('w:tcBorders')
        for edge in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
            b = OxmlElement(f'w:{edge}')
            b.set(qn('w:val'), 'nil')
            tcB.append(b)
        tcPr.append(tcB)
    pfd = ft.cell(0, 0).paragraphs[0]
    pfd.alignment = WD_ALIGN_PARAGRAPH.CENTER
    pfd.add_run("_______________________________\n").bold = True
    rnd = pfd.add_run((session.metadata.docente or "Docente de la Sesión") + "\n")
    rnd.bold = True
    rnd.font.size = Pt(9.5)
    rcd = pfd.add_run("Docente de la Sesión")
    rcd.font.size = Pt(8.5)

    # Firma Director
    pfs = ft.cell(0, 1).paragraphs[0]
    pfs.alignment = WD_ALIGN_PARAGRAPH.CENTER
    pfs.add_run("_______________________________\n").bold = True
    rns = pfs.add_run((session.metadata.director or "Director de la I.E.") + "\n")
    rns.bold = True
    rns.font.size = Pt(9.5)
    rcs = pfs.add_run("Director de la I.E.")
    rcs.font.size = Pt(8.5)

    # ===============================================================
    # FICHA DE TRABAJO (SI SE SOLICITA)
    # ===============================================================
    if session.ficha_trabajo and session.ficha_trabajo.titulo:
        doc.add_page_break()
        
        f_sec = doc.add_section()
        f_sec.top_margin = Inches(0.8)
        f_sec.bottom_margin = Inches(0.8)
        f_sec.left_margin = Inches(0.8)
        f_sec.right_margin = Inches(0.8)

        ft_tbl = doc.add_table(rows=1, cols=1)
        ft_tbl.autofit = False
        ft_tbl.rows[0].cells[0].width = Inches(6.67)
        add_table_borders_black(ft_tbl, sz='4')
        set_cell_text_white_bold(ft_tbl.cell(0, 0), "FICHA DE TRABAJO DE APRENDIZAJE INDEPENDIENTE", font_size_pt=11.5)
        set_cell_background(ft_tbl.cell(0, 0), '2980B9')
        set_cell_margins(ft_tbl.cell(0, 0), top=120, bottom=120, left=180, right=180)

        doc.add_paragraph().paragraph_format.space_before = Pt(10)

        stud_tbl = doc.add_table(rows=1, cols=2)
        stud_tbl.autofit = False
        add_table_borders(stud_tbl, color='CBD5E1', sz='4')
        
        set_cell_margins(stud_tbl.cell(0, 0), top=80, bottom=80, left=120, right=120)
        p_st1 = stud_tbl.cell(0, 0).paragraphs[0]
        r_st1 = p_st1.add_run("Estudiante: __________________________________________________")
        r_st1.bold = True
        r_st1.font.size = Pt(9.5)
        
        set_cell_margins(stud_tbl.cell(0, 1), top=80, bottom=80, left=120, right=120)
        p_st2 = stud_tbl.cell(0, 1).paragraphs[0]
        p_st2.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        r_st2 = p_st2.add_run("Grado y Sección: ________________")
        r_st2.bold = True
        r_st2.font.size = Pt(9.5)

        for row in stud_tbl.rows:
            row.cells[0].width = Inches(4.5)
            row.cells[1].width = Inches(2.17)

        doc.add_paragraph().paragraph_format.space_before = Pt(8)

        p_ft_t = doc.add_paragraph()
        p_ft_t.paragraph_format.space_after = Pt(4)
        rf_t = p_ft_t.add_run("Actividad: " + session.ficha_trabajo.titulo.upper())
        rf_t.bold = True
        rf_t.font.size = Pt(12)
        rf_t.font.color.rgb = RGBColor(41, 128, 185)

        if session.ficha_trabajo.indicaciones:
            p_ft_ind = doc.add_paragraph()
            p_ft_ind.paragraph_format.space_after = Pt(12)
            p_ft_ind.paragraph_format.line_spacing = 1.15
            p_ft_ind.add_run("Indicaciones: ").bold = True
            p_ft_ind.runs[0].font.size = Pt(9.5)
            p_ft_ind.add_run(session.ficha_trabajo.indicaciones).font.size = Pt(9.5)
            p_ft_ind.runs[1].font.italic = True

        act_html = session.ficha_trabajo.actividades or ""
        soup_act = BeautifulSoup(act_html, 'html.parser')
        
        def add_act_element(element, is_bold=False, is_italic=False, list_style=None):
            if isinstance(element, Tag):
                if element.name in ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']:
                    p = doc.add_paragraph()
                    p.paragraph_format.space_before = Pt(10)
                    p.paragraph_format.space_after = Pt(4)
                    r = p.add_run(element.get_text().strip())
                    r.bold = True
                    r.font.size = Pt(11)
                elif element.name == 'p':
                    p = doc.add_paragraph()
                    p.paragraph_format.space_after = Pt(6)
                    p.paragraph_format.line_spacing = 1.15
                    append_html_to_cell_or_paragraph(p, str(element), default_font_size=9.5)
                elif element.name == 'ul':
                    for li in element.find_all('li', recursive=False):
                        p = doc.add_paragraph(style='List Bullet')
                        p.paragraph_format.space_after = Pt(3)
                        p.paragraph_format.line_spacing = 1.15
                        append_html_to_cell_or_paragraph(p, str(li), default_font_size=9.5)
                elif element.name == 'ol':
                    for li in element.find_all('li', recursive=False):
                        p = doc.add_paragraph(style='List Number')
                        p.paragraph_format.space_after = Pt(3)
                        p.paragraph_format.line_spacing = 1.15
                        append_html_to_cell_or_paragraph(p, str(li), default_font_size=9.5)
                elif element.name == 'table':
                    rows = element.find_all('tr')
                    if rows:
                        max_c = max(len(r.find_all(['td', 'th'])) for r in rows)
                        if max_c > 0:
                            tbl = doc.add_table(rows=len(rows), cols=max_c)
                            tbl.autofit = True
                            add_table_borders(tbl)
                            for ri, row in enumerate(rows):
                                cells = row.find_all(['td', 'th'])
                                for ci, cell_h in enumerate(cells):
                                    if ci < max_c:
                                        c = tbl.cell(ri, ci)
                                        set_cell_margins(c, top=80, bottom=80, left=100, right=100)
                                        p_cell = c.paragraphs[0]
                                        p_cell.paragraph_format.space_after = Pt(0)
                                        p_cell.paragraph_format.line_spacing = 1.1
                                        if cell_h.name == 'th':
                                            set_cell_background(c, 'F2F2F2')
                                            append_html_to_cell_or_paragraph(p_cell, f"<strong>{cell_h.get_text()}</strong>")
                                        else:
                                            append_html_to_cell_or_paragraph(p_cell, str(cell_h))
                else:
                    for child in element.children:
                        add_act_element(child, is_bold, is_italic)

        for child in soup_act.children:
            add_act_element(child)

    # ===============================================================
    # TABLA 7 & 8: LISTA DE COTEJO (SI SE INCLUYEN ALUMNOS)
    # ===============================================================
    alumnos = session.alumnos
    criterios = session.proposito.criterios
    
    if alumnos and len(alumnos) > 0 and len(criterios) > 0:
        doc.add_page_break()
        
        lc_sec = doc.add_section()
        lc_sec.page_width = Inches(11.69)
        lc_sec.page_height = Inches(8.27)
        lc_sec.top_margin = Inches(0.5)
        lc_sec.bottom_margin = Inches(0.5)
        lc_sec.left_margin = Inches(0.6)
        lc_sec.right_margin = Inches(0.6)
        
        lc_tbl = doc.add_table(rows=1, cols=1)
        lc_tbl.autofit = False
        add_table_borders_black(lc_tbl, sz='4')
        set_cell_text_white_bold(lc_tbl.cell(0, 0), "LISTA DE COTEJO DE EVALUACIÓN FORMATIVA", font_size_pt=11.5)
        set_cell_background(lc_tbl.cell(0, 0), '2C3E50')
        set_cell_margins(lc_tbl.cell(0, 0), top=100, bottom=100, left=180, right=180)
        set_table_col_widths_and_indent(lc_tbl, [11097], indent_twip=-714)

        doc.add_paragraph().paragraph_format.space_before = Pt(6)

        lch_tbl = doc.add_table(rows=1, cols=4)
        lch_tbl.autofit = False
        add_table_borders_black(lch_tbl, sz='4')
        
        _label(lch_tbl.cell(0, 0), "IE / Área")
        _val(lch_tbl.cell(0, 1), f"{session.metadata.institucion or 'IE'} / {session.metadata.area or 'Matemática'}")
        _label(lch_tbl.cell(0, 2), "Grado / Sección")
        _val(lch_tbl.cell(0, 3), f"{session.metadata.grado or ''} \"{session.metadata.seccion or ''}\"")
        set_table_col_widths_and_indent(lch_tbl, [1800, 4748, 1800, 2749], indent_twip=-714)

        doc.add_paragraph().paragraph_format.space_before = Pt(6)

        num_cols = 2 + len(criterios) * 2
        lct = doc.add_table(rows=2 + len(alumnos), cols=num_cols)
        lct.autofit = False
        add_table_borders_black(lct, sz='4')

        lct.cell(0, 0).merge(lct.cell(1, 0))
        _label(lct.cell(0, 0), "N°")
        set_cell_background(lct.cell(0, 0), 'FFF2CC')
        lct.cell(0, 0).paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER

        lct.cell(0, 1).merge(lct.cell(1, 1))
        _label(lct.cell(0, 1), "ESTUDIANTES")
        set_cell_background(lct.cell(0, 1), 'FFF2CC')

        CRIT_PALETTE = ['C5E0B3', 'BDD6EE', 'FBE4D5', 'FFE599', 'D9E1F2', 'FADBD8']

        for ci, crit in enumerate(criterios):
            sc = 2 + ci * 2
            cell_crit_hdr = lct.cell(0, sc).merge(lct.cell(0, sc + 1))
            bg_color = CRIT_PALETTE[ci % len(CRIT_PALETTE)]
            set_cell_background(cell_crit_hdr, bg_color)
            set_cell_margins(cell_crit_hdr, top=60, bottom=60, left=60, right=60)
            p_ch = cell_crit_hdr.paragraphs[0]
            p_ch.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p_ch.paragraph_format.space_before = Pt(0)
            p_ch.paragraph_format.space_after = Pt(0)
            p_ch.paragraph_format.line_spacing = 1.0
            r_ch = p_ch.add_run(f"Criterio {ci + 1}: {crit}")
            r_ch.bold = True
            r_ch.font.size = Pt(7.5)

            _label(lct.cell(1, sc), "SI")
            set_cell_background(lct.cell(1, sc), 'FFF2CC')
            lct.cell(1, sc).paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
            _label(lct.cell(1, sc + 1), "NO")
            set_cell_background(lct.cell(1, sc + 1), 'FFF2CC')
            lct.cell(1, sc + 1).paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER

        for ri, stud in enumerate(alumnos):
            rn = 2 + ri
            _val(lct.cell(rn, 0), str(ri + 1))
            lct.cell(rn, 0).paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
            _val(lct.cell(rn, 1), "" if stud.startswith("Estudiante ") else stud)
            for ci in range(len(criterios)):
                sc = 2 + ci * 2
                _val(lct.cell(rn, sc), "")
                _val(lct.cell(rn, sc + 1), "")

        # Anchos en twips
        lc_widths = [400, 4562]
        rem_width = 11097 - (400 + 4562)
        crit_pair_w = rem_width // len(criterios)
        for _ in range(len(criterios)):
            w_si = int(crit_pair_w * 0.55)
            w_no = crit_pair_w - w_si
            lc_widths.extend([w_si, w_no])

        set_table_col_widths_and_indent(lct, lc_widths, indent_twip=-714)

    stream = io.BytesIO()
    doc.save(stream)
    stream.seek(0)
    return stream
