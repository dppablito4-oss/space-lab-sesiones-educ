"""
DOCX Builder for SessionDocument v1 (Native Pydantic v1 model).

Genera un documento .docx nativo oficial MINEDU con:
  - Formato XML de 13 columnas para datos informativos
  - Tablas con bordes negros 0.5pt (sz=4), colores de encabezado (Peach, Blue, Yellow)
  - Procesos pedagógicos ordenados con contenido HTML/Rich
  - Ficha de trabajo y Lista de cotejo dinámicas
  - Soporte para Educación Inicial (Juego Libre en los Sectores)
"""
from __future__ import annotations
import io
import re
from html import escape

from bs4 import BeautifulSoup, Tag, NavigableString
from docx.document import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.section import WD_ORIENT, WD_SECTION
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from word_math import append_mixed_text, uppercase_prose, protect_math_html
from document_template import new_document_from_template, resource_root

from models.session_document import SessionDocumentV1
from docx_builder import (
    set_cell_background,
    set_cell_margins,
    add_table_borders,
    add_table_borders_black,
    set_table_col_widths_and_indent,
    set_cell_text_white_bold,
    format_latex_to_unicode,
    append_html_to_cell_or_paragraph
)


def _set_cell_text_direction(cell, value: str = "btLr") -> None:
    tc_pr = cell._tc.get_or_add_tcPr()
    direction = tc_pr.find(qn("w:textDirection"))
    if direction is None:
        direction = OxmlElement("w:textDirection")
        tc_pr.append(direction)
    direction.set(qn("w:val"), value)


def _set_repeat_table_header(row) -> None:
    tr_pr = row._tr.get_or_add_trPr()
    header = tr_pr.find(qn("w:tblHeader"))
    if header is None:
        header = OxmlElement("w:tblHeader")
        tr_pr.append(header)
    header.set(qn("w:val"), "true")


def _keep_row_together(row) -> None:
    tr_pr = row._tr.get_or_add_trPr()
    if tr_pr.find(qn("w:cantSplit")) is None:
        tr_pr.append(OxmlElement("w:cantSplit"))


def _compact_empty_paragraphs(doc) -> None:
    for paragraph in doc.paragraphs:
        if not paragraph.text.strip():
            paragraph.paragraph_format.space_before = Pt(0)
            paragraph.paragraph_format.space_after = Pt(0)
            paragraph.paragraph_format.line_spacing = 1.0
    # HTML headings often leave an empty paragraph before the following block.
    # Compact those spacers, retaining the single writing line in empty cells.
    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                if len(cell.paragraphs) < 2:
                    continue
                for paragraph in cell.paragraphs:
                    if not paragraph.text.strip() and not paragraph._p.xpath('.//w:drawing|.//m:oMath|.//w:br'):
                        paragraph.paragraph_format.space_before = Pt(0)
                        paragraph.paragraph_format.space_after = Pt(0)
                        paragraph.paragraph_format.line_spacing = Pt(1)


def _ordered_processes(moment):
    """Honor the canonical process order without discarding source titles."""
    indexed = list(enumerate(moment.procesos))
    indexed.sort(key=lambda item: (
        item[1].orden is None,
        item[1].orden if item[1].orden is not None else item[0],
        item[0],
    ))
    return [process for _, process in indexed]


def _hex(value: str, fallback: str) -> str:
    clean = str(value or '').lstrip('#').upper()
    return clean if re.fullmatch(r'[0-9A-F]{6}', clean) else fallback


def _blend_with_white(hex_color: str, white_ratio: float) -> str:
    ratio = max(0.0, min(1.0, white_ratio))
    rgb = [int(hex_color[i:i + 2], 16) for i in (0, 2, 4)]
    return ''.join(f'{round(channel * (1 - ratio) + 255 * ratio):02X}' for channel in rgb)


def _rgb(hex_color: str) -> RGBColor:
    return RGBColor(*(int(hex_color[i:i + 2], 16) for i in (0, 2, 4)))


def _apply_presentation(doc: Document, doc_v1: SessionDocumentV1) -> None:
    """Apply final shared tokens without flattening the document structure."""
    p = doc_v1.presentation
    primary = _hex(p.primaryColor, '000000')
    scale = float(p.fontSizePt) / 10.0
    margins = {
        'compact': (40, 70), 'standard': (70, 100),
        'comfortable': (100, 140), 'spacious': (130, 180),
    }
    vertical, horizontal = margins[p.cellPadding]

    for paragraph in doc.paragraphs:
        paragraph.paragraph_format.line_spacing = float(p.lineHeight)
        for run in paragraph.runs:
            run.font.name = p.fontFamily
            run._element.get_or_add_rPr().rFonts.set(qn('w:eastAsia'), p.fontFamily)
            if run.font.size:
                run.font.size = Pt(max(7, run.font.size.pt * scale))

    for table in doc.tables:
        for edge in table._tbl.xpath('.//w:tblBorders/*'):
            edge.set(qn('w:color'), primary)
        seen_tcs = set()
        for row in table.rows:
            for cell in row.cells:
                tc = cell._tc
                if tc in seen_tcs:
                    continue
                seen_tcs.add(tc)
                set_cell_margins(cell, top=vertical, bottom=vertical, left=horizontal, right=horizontal)
                for paragraph in cell.paragraphs:
                    paragraph.paragraph_format.line_spacing = float(p.lineHeight)
                    for run in paragraph.runs:
                        run.font.name = p.fontFamily
                        run._element.get_or_add_rPr().rFonts.set(qn('w:eastAsia'), p.fontFamily)
                        if run.font.size:
                            run.font.size = Pt(max(7, run.font.size.pt * scale))

def _preprocess_v1_latex(doc_v1: SessionDocumentV1):
    """Preprocesa todas las cadenas del documento v1 convirtiendo LaTeX a Unicode."""
    if doc_v1.metadata.titulo:
        doc_v1.metadata.titulo = format_latex_to_unicode(doc_v1.metadata.titulo)
    if doc_v1.proposito.texto:
        doc_v1.proposito.texto = format_latex_to_unicode(doc_v1.proposito.texto)
    if doc_v1.proposito.conocimientos:
        doc_v1.proposito.conocimientos = format_latex_to_unicode(doc_v1.proposito.conocimientos)
    if doc_v1.proposito.estandar:
        doc_v1.proposito.estandar = format_latex_to_unicode(doc_v1.proposito.estandar)
    if doc_v1.proposito.evidencia:
        doc_v1.proposito.evidencia = format_latex_to_unicode(doc_v1.proposito.evidencia)
    if doc_v1.proposito.desempeno:
        doc_v1.proposito.desempeno = format_latex_to_unicode(doc_v1.proposito.desempeno)

    doc_v1.proposito.capacidades = [format_latex_to_unicode(c) for c in doc_v1.proposito.capacidades]
    doc_v1.proposito.criterios = [format_latex_to_unicode(c) for c in doc_v1.proposito.criterios]
    if doc_v1.evaluacion.criterioConsolidado:
        doc_v1.evaluacion.criterioConsolidado = format_latex_to_unicode(doc_v1.evaluacion.criterioConsolidado)
    if doc_v1.evaluacion.evidencia:
        doc_v1.evaluacion.evidencia = format_latex_to_unicode(doc_v1.evaluacion.evidencia)
    if doc_v1.evaluacion.instrumento:
        doc_v1.evaluacion.instrumento = format_latex_to_unicode(doc_v1.evaluacion.instrumento)

    for m in [doc_v1.momentos.inicio, doc_v1.momentos.desarrollo, doc_v1.momentos.cierre]:
        for proc in _ordered_processes(m):
            if proc.titulo:
                proc.titulo = format_latex_to_unicode(proc.titulo)
            if proc.contenido and proc.contenido.value:
                proc.contenido.value = format_latex_to_unicode(proc.contenido.value)

    if doc_v1.fichaTrabajo:
        if doc_v1.fichaTrabajo.titulo:
            doc_v1.fichaTrabajo.titulo = format_latex_to_unicode(doc_v1.fichaTrabajo.titulo)
        if doc_v1.fichaTrabajo.indicaciones:
            doc_v1.fichaTrabajo.indicaciones = format_latex_to_unicode(doc_v1.fichaTrabajo.indicaciones)
        if doc_v1.fichaTrabajo.actividades:
            doc_v1.fichaTrabajo.actividades = format_latex_to_unicode(doc_v1.fichaTrabajo.actividades)


def build_docx_from_v1(doc_v1: SessionDocumentV1) -> io.BytesIO:
    """
    Construye un documento .docx nativo oficial a partir de un SessionDocumentV1.
    """
    _preprocess_v1_latex(doc_v1)

    doc = new_document_from_template()
    list_bullet_style = next((s for s in doc.styles if s.name == "List Bullet"), None)

    # Márgenes exactos A4
    for s in doc.sections:
        s.page_width = Inches(8.27)
        s.page_height = Inches(11.69)
        s.top_margin = Inches(0.75)
        s.bottom_margin = Inches(0.5)
        s.header_distance = Inches(0.1)
        s.footer_distance = Inches(0.2)
        s.left_margin = Inches(0.75)
        s.right_margin = Inches(0.75)

    # Estilo Normal
    style_normal = doc.styles['Normal']
    presentation = doc_v1.presentation
    PRIMARY = _hex(presentation.primaryColor, '000000')
    ACCENT = _hex(presentation.accentColor, 'C0392B')
    HEADER_BG = _hex(presentation.headerBackground, 'BDD6EE')
    PRIMARY_RGB = _rgb(PRIMARY)
    ACCENT_RGB = _rgb(ACCENT)
    style_normal.font.name = presentation.fontFamily
    style_normal.font.size = Pt(presentation.fontSizePt)
    style_normal.font.color.rgb = PRIMARY_RGB

    # Paleta de colores institucional
    PEACH = _blend_with_white(ACCENT, 0.78)
    BLUE_HDR = HEADER_BG
    YELLOW_HDR = _blend_with_white(PRIMARY, 0.82)
    GRAY_VAL = _blend_with_white(PRIMARY, 0.94)
    PEACH_MOM = _blend_with_white(ACCENT, 0.88)
    GRAY_MOM = _blend_with_white(PRIMARY, 0.90)
    YELLOW_VAL = _blend_with_white(ACCENT, 0.92)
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
        append_mixed_text(p, text or "", font_size=9)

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
        clean_items = [item for item in (items or []) if str(item or "").strip()]
        for i, item in enumerate(clean_items):
            p = cell.paragraphs[0] if i == 0 else cell.add_paragraph()
            if list_bullet_style is not None:
                p.style = list_bullet_style
            p.paragraph_format.space_after = Pt(2)
            append_html_to_cell_or_paragraph(p, item, default_font_size=9)

    def make_vertical_text(text: str) -> str:
        return text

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
            rt = p_t.add_run(u"\u23f1 TIEMPO: " + str(tiempo) + " min")
            rt.bold = True
            rt.font.size = Pt(8.5)
            rt.font.color.rgb = RGBColor(192, 57, 43)

    def _write_vertical_cell(cell, txt):
        set_cell_background(cell, PEACH_MOM)
        set_cell_margins(cell, top=120, bottom=120, left=40, right=40)
        _set_cell_text_direction(cell)
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.line_spacing = 1.0
        p.paragraph_format.space_after = Pt(0)
        r = p.add_run(make_vertical_text(txt))
        r.bold = True
        r.font.size = Pt(8.5)
        r.font.color.rgb = ACCENT_RGB

    # ── Header nativo ──
    section = doc.sections[0]
    section.different_first_page_header_footer = False
    header = section.header
    header.is_linked_to_previous = False

    # The official artwork is part of the sanitized template header. Only use
    # the app logo fallback when the template is unavailable.
    header_has_artwork = bool(header._element.xpath('.//w:drawing | .//w:pict'))
    if not header_has_artwork:
        logo_stream = None
        try:
            logo_path = resource_root() / "assets" / "logo.png"
            if logo_path.exists():
                with open(logo_path, "rb") as f:
                    logo_stream = io.BytesIO(f.read())
        except Exception:
            pass

        p_logo = header.add_paragraph()
        p_logo.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_logo.paragraph_format.space_before = Pt(0)
        p_logo.paragraph_format.space_after = Pt(4)
        if logo_stream:
            p_logo.add_run().add_picture(logo_stream, height=Inches(0.55))
        else:
            lbl = p_logo.add_run("Space Lab")
            lbl.bold = True
            lbl.font.size = Pt(11)
            lbl.font.color.rgb = RGBColor(56, 189, 248)

        p_div = header.add_paragraph()
        p_div.paragraph_format.space_before = Pt(3)
        p_div.paragraph_format.space_after = Pt(6)
        p_brd = OxmlElement('w:pBdr')
        bottom_border = OxmlElement('w:bottom')
        bottom_border.set(qn('w:val'), 'single')
        bottom_border.set(qn('w:sz'), '12')
        bottom_border.set(qn('w:space'), '1')
        bottom_border.set(qn('w:color'), '334155')
        p_brd.append(bottom_border)
        p_div._p.get_or_add_pPr().append(p_brd)

    meta = doc_v1.metadata
    prop = doc_v1.proposito
    evaluacion = doc_v1.evaluacion
    criterios_documento = list(prop.criterios)
    if evaluacion.criterioConsolidado and evaluacion.criterioConsolidado not in criterios_documento:
        criterios_documento.append(evaluacion.criterioConsolidado)
    evidencia_documento = prop.evidencia or evaluacion.evidencia
    instrumento_documento = prop.instrumento or evaluacion.instrumento

    # The reference template starts with the official session identifier before
    # the informative-data table. Keep this visible in every DOCX export.
    p_session = doc.add_paragraph()
    p_session.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_session.paragraph_format.space_before = Pt(0)
    p_session.paragraph_format.space_after = Pt(5)
    r_session = p_session.add_run(
        f"SESIÓN DE APRENDIZAJE N° {meta.numeroSesion or '01'}"
    )
    r_session.bold = True
    r_session.font.size = Pt(12)
    r_session.font.color.rgb = RGBColor(0, 0, 0)

    # ── TABLA 0: DATOS INFORMATIVOS (13 columnas, 3 filas) ──
    _DI_TWIPS = [1221, 622, 391, 601, 1134, 850, 851, 568, 142, 1275, 426, 1134, 1274]
    di = doc.add_table(rows=4, cols=13)
    di.autofit = False
    add_table_borders_black(di, sz='4')

    # Fila 0
    c_ie_lbl = di.cell(0, 0).merge(di.cell(0, 2))
    _label(c_ie_lbl, "Institución Educativa")
    c_ie_val = di.cell(0, 3).merge(di.cell(0, 6))
    _val(c_ie_val, meta.institucion or "I.E.")

    c_nv_lbl = di.cell(0, 7).merge(di.cell(0, 8))
    _label(c_nv_lbl, "Nivel")
    c_nv_val = di.cell(0, 9).merge(di.cell(0, 12))
    _val(c_nv_val, meta.nivel or "SECUNDARIA")

    # Fila 1: jurisdicción educativa. La plantilla visual no la mostraba en
    # celdas, pero el contrato v1 sí la conserva y no debe perderse al exportar.
    c_dre_lbl = di.cell(1, 0).merge(di.cell(1, 1))
    _label(c_dre_lbl, "DRE")
    c_dre_val = di.cell(1, 2).merge(di.cell(1, 6))
    _val(c_dre_val, meta.dre or "")
    c_ugel_lbl = di.cell(1, 7).merge(di.cell(1, 8))
    _label(c_ugel_lbl, "UGEL")
    c_ugel_val = di.cell(1, 9).merge(di.cell(1, 12))
    _val(c_ugel_val, meta.ugel or "")

    # Fila 2
    _label(di.cell(2, 0), "Docente")
    c_doc_val = di.cell(2, 1).merge(di.cell(2, 6))
    _val(c_doc_val, meta.docente or "")

    c_ar_lbl = di.cell(2, 7).merge(di.cell(2, 8))
    _label(c_ar_lbl, "Área")
    c_ar_val = di.cell(2, 9).merge(di.cell(2, 10))
    _val(c_ar_val, meta.area or "")

    _label(di.cell(2, 11), "Unidad/ Proyecto")
    _val(di.cell(2, 12), meta.unidad or "")

    # Fila 3
    _label(di.cell(3, 0), "Grado")
    _val(di.cell(3, 1), meta.grado or "")

    c_sec_lbl = di.cell(3, 2).merge(di.cell(3, 3))
    _label(c_sec_lbl, "Sección")
    _val(di.cell(3, 4), meta.seccion or "")

    _label(di.cell(3, 5), "Fecha")
    c_fec_val = di.cell(3, 6).merge(di.cell(3, 7))
    _val(c_fec_val, meta.fecha or "")

    c_dur_lbl = di.cell(3, 8).merge(di.cell(3, 9))
    _label(c_dur_lbl, "Duración (minutos)")
    c_dur_val = di.cell(3, 10).merge(di.cell(3, 12))
    _val(c_dur_val, f"{meta.duracionMinutos} min" if meta.duracionMinutos else "90 min")

    set_table_col_widths_and_indent(di, _DI_TWIPS, indent_twip=-289)
    doc.add_paragraph().paragraph_format.space_before = Pt(4)

    # ── TABLA 1: TÍTULO, PROPÓSITO Y CONOCIMIENTOS ──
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
    append_mixed_text(
        p_tit,
        meta.titulo or "Título de la sesión de aprendizaje",
        font_name=presentation.fontFamily,
        font_size=10.5,
        bold=True,
        font_color=ACCENT_RGB,
    )

    _hdr(pc.cell(2, 0), "PROPÓSITO DE LA SESIÓN", bg=BLUE_HDR, sz=9.5)

    cell_prop = pc.cell(3, 0)
    set_cell_background(cell_prop, 'FFFFFF')
    set_cell_margins(cell_prop, top=80, bottom=80, left=120, right=120)
    p_prop = cell_prop.paragraphs[0]
    p_prop.paragraph_format.space_before = Pt(0)
    p_prop.paragraph_format.space_after = Pt(0)
    p_prop.paragraph_format.line_spacing = 1.15
    append_html_to_cell_or_paragraph(p_prop, prop.texto or "No especificado", default_font_size=9.5)

    _hdr(pc.cell(4, 0), "CONOCIMIENTOS", bg=YELLOW_HDR, sz=9.5)

    cell_con = pc.cell(5, 0)
    set_cell_background(cell_con, 'FFFFFF')
    set_cell_margins(cell_con, top=80, bottom=80, left=120, right=120)
    p_con = cell_con.paragraphs[0]
    p_con.paragraph_format.space_before = Pt(0)
    p_con.paragraph_format.space_after = Pt(0)
    p_con.paragraph_format.line_spacing = 1.15
    append_html_to_cell_or_paragraph(p_con, prop.conocimientos or "No especificado", default_font_size=9.5)

    set_table_col_widths_and_indent(pc, _T1_TWIPS, indent_twip=-289)
    doc.add_paragraph().paragraph_format.space_before = Pt(4)

    # ── TABLA 2: PROPÓSITOS DE APRENDIZAJE ──
    _PA_TWIPS = [1702, 2410, 3543, 1418, 1417]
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
    append_mixed_text(p_comp, prop.competencia or "No especificada", font_size=9.5)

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
    append_mixed_text(p_est, prop.estandar or "No especificado", font_size=9.5)
    if prop.desempeno:
        p_des = c_est.add_paragraph()
        p_des.paragraph_format.space_before = Pt(3)
        p_des.paragraph_format.space_after = Pt(0)
        p_des.paragraph_format.line_spacing = 1.15
        rd1 = p_des.add_run("Desempeño precisado: ")
        rd1.bold = True
        rd1.font.size = Pt(9.5)
        append_mixed_text(p_des, prop.desempeno, font_size=9.5)

    headers_pa = ["COMPETENCIAS", "CAPACIDADES", "CRITERIOS DE EVALUACION", "PRODUCTO / EVIDENCIA", "INSTRUMENTOS DE EVALUACIÓN"]
    for i, ht in enumerate(headers_pa):
        header_cell = pa.cell(3, i).merge(pa.cell(4, i))
        _hdr(header_cell, ht, bg=BLUE_HDR, sz=8.0)

    c_comp_v = pa.cell(5, 0)
    set_cell_background(c_comp_v, 'FFFFFF')
    set_cell_margins(c_comp_v, top=100, bottom=100, left=100, right=100)
    p_cv = c_comp_v.paragraphs[0]
    p_cv.paragraph_format.space_before = Pt(0)
    p_cv.paragraph_format.space_after = Pt(0)
    p_cv.paragraph_format.line_spacing = 1.1
    append_mixed_text(p_cv, prop.competencia or "No especificada", font_size=8.5)

    _bullet_cell(pa.cell(5, 1), prop.capacidades)
    _bullet_cell(pa.cell(5, 2), criterios_documento)

    c_ev = pa.cell(5, 3)
    set_cell_background(c_ev, 'FFFFFF')
    set_cell_margins(c_ev, top=100, bottom=100, left=100, right=100)
    p_ev = c_ev.paragraphs[0]
    p_ev.paragraph_format.space_before = Pt(0)
    p_ev.paragraph_format.space_after = Pt(0)
    p_ev.paragraph_format.line_spacing = 1.1
    append_mixed_text(p_ev, evidencia_documento or "", font_size=8.5)

    c_ins_v = pa.cell(5, 4)
    set_cell_background(c_ins_v, GRAY_VAL)
    set_cell_margins(c_ins_v, top=100, bottom=100, left=100, right=100)
    p_iv = c_ins_v.paragraphs[0]
    p_iv.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_iv.paragraph_format.space_before = Pt(0)
    p_iv.paragraph_format.space_after = Pt(0)
    p_iv.paragraph_format.line_spacing = 1.1
    ri_v = p_iv.add_run(instrumento_documento or "")
    ri_v.bold = True
    ri_v.font.size = Pt(8.5)

    set_cell_margins(pa.cell(5, 1), top=40, bottom=40, left=40, right=40)
    set_cell_margins(pa.cell(5, 2), top=40, bottom=40, left=40, right=40)
    set_cell_margins(pa.cell(5, 3), top=40, bottom=40, left=40, right=40)

    set_table_col_widths_and_indent(pa, _PA_TWIPS, indent_twip=-289)
    doc.add_paragraph().paragraph_format.space_before = Pt(4)

    # ── TABLA 3: COMPETENCIAS TRANSVERSALES ──
    _CT_TWIPS = [3403, 7087]
    cts = doc_v1.competenciasTransversales
    n_ct = len(cts) if cts else 2
    ct_tbl = doc.add_table(rows=1 + n_ct, cols=2)
    ct_tbl.autofit = False
    add_table_borders_black(ct_tbl, sz='4')

    _hdr(ct_tbl.cell(0, 0), "COMPETENCIAS TRANSVERSALES", bg=YELLOW_HDR, sz=9)
    _hdr(ct_tbl.cell(0, 1), "CRITERIOS DE EVALUACION", bg=YELLOW_HDR, sz=9)
    _set_repeat_table_header(ct_tbl.rows[0])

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

    # ── TABLA 4: ENFOQUES TRANSVERSALES ──
    _ET_TWIPS = [2269, 1559, 6662]
    enfoques = doc_v1.enfoquesTransversales
    n_enf = len(enfoques) if enfoques else 2
    et_tbl = doc.add_table(rows=1 + n_enf, cols=3)
    et_tbl.autofit = False
    add_table_borders_black(et_tbl, sz='4')

    headers_et = ["Enfoque(s) transversal(es)", "Valores", "Actitudes o acciones observables"]
    for i, ht in enumerate(headers_et):
        _hdr(et_tbl.cell(0, i), ht, bg=YELLOW_HDR, sz=9)
    _set_repeat_table_header(et_tbl.rows[0])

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

    # ── TABLA 5: RECURSOS Y MATERIALES ──
    _REC_TWIPS = [3403, 7087]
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
    p_r0.add_run(doc_v1.recursos.enlaces or "https://www.perueduca.pe/#/home/materiales-educativos").font.size = Pt(8.5)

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
    p_r2.add_run(doc_v1.recursos.materiales or "Ficha de actividades N° 01-02").font.size = Pt(8.5)

    _hdr(rec.cell(3, 0), "Actividades de Refuerzo Escolar (N° ficha y Título)", bg=YELLOW_HDR, sz=8.5)
    set_cell_background(rec.cell(3, 1), GRAY_VAL)
    set_cell_margins(rec.cell(3, 1), top=80, bottom=80, left=120, right=120)
    p_r3 = rec.cell(3, 1).paragraphs[0]
    p_r3.paragraph_format.space_before = Pt(0)
    p_r3.paragraph_format.space_after = Pt(0)
    p_r3.paragraph_format.line_spacing = 1.1
    p_r3.add_run(doc_v1.recursos.refuerzo or "No especificado").font.size = Pt(8.5)

    set_table_col_widths_and_indent(rec, _REC_TWIPS, indent_twip=-289)
    doc.add_paragraph().paragraph_format.space_before = Pt(4)

    # ── TABLA 6: SECUENCIAL DE MOMENTOS DE LA SESIÓN ──
    _MOM_TWIPS = [1702, 283, 8080, 425]
    des_procs = _ordered_processes(doc_v1.momentos.desarrollo)
    n_rows = 4

    mt = doc.add_table(rows=n_rows, cols=4)
    mt.autofit = False
    add_table_borders_black(mt, sz='4')

    _hdr(mt.cell(0, 0), "MOMENTOS DE LA SESIÓN", bg=YELLOW_HDR, sz=9.5)
    cell_est_hdr = mt.cell(0, 1).merge(mt.cell(0, 3))
    _hdr(cell_est_hdr, "ESTRATEGIAS / ACTIVIDADES", bg=YELLOW_HDR, sz=9.5)
    _set_repeat_table_header(mt.rows[0])

    # Fila 1: INICIO
    _write_momento_cell(mt.cell(1, 0), "INICIO:",
        "Saberes Previos\nProblematización\nPropósito y organización",
        str(doc_v1.momentos.inicio.tiempoMinutos))
    _write_vertical_cell(mt.cell(1, 1), "MOTIVACION")
    _write_vertical_cell(mt.cell(1, 3), "EVALUACION")

    cell_ini = mt.cell(1, 2)
    set_cell_background(cell_ini, 'FFFFFF')
    set_cell_margins(cell_ini, top=100, bottom=100, left=140, right=140)
    cell_ini.text = ""
    for proc in _ordered_processes(doc_v1.momentos.inicio):
        if proc.titulo and proc.id not in ('actividad', 'proceso_1'):
            ppt = cell_ini.add_paragraph()
            ppt.paragraph_format.space_before = Pt(2)
            ppt.paragraph_format.space_after = Pt(2)
            append_mixed_text(ppt, uppercase_prose(proc.titulo) + ":", bold=True, font_size=9.5, font_color=PRIMARY_RGB)
        append_html_to_cell_or_paragraph(cell_ini, proc.contenido.value, default_font_size=9.5)

    # Fila 2: DESARROLLO (the template reserves one expandable content row).
    _write_momento_cell(mt.cell(2, 0), "DESARROLLO:",
        "Gestión y Acompañamiento del Desarrollo de las Competencias\n(Procesos didácticos del Área)",
        str(doc_v1.momentos.desarrollo.tiempoMinutos))
    _write_vertical_cell(mt.cell(2, 1), "MOTIVACION")
    _write_vertical_cell(mt.cell(2, 3), "EVALUACION")

    cell_des = mt.cell(2, 2)
    set_cell_background(cell_des, 'FFFFFF')
    set_cell_margins(cell_des, top=100, bottom=100, left=140, right=140)
    cell_des.text = ""
    if des_procs:
        for proc in des_procs:
            ppt = cell_des.add_paragraph()
            ppt.paragraph_format.space_before = Pt(2)
            ppt.paragraph_format.space_after = Pt(4)
            append_mixed_text(ppt, uppercase_prose(proc.titulo), bold=True, font_size=9.5, font_color=ACCENT_RGB)
            append_html_to_cell_or_paragraph(cell_des, proc.contenido.value, default_font_size=9.5)
    else:
        append_html_to_cell_or_paragraph(cell_des, "Gestión y Acompañamiento del Desarrollo de Competencias...", default_font_size=9.5)

    # Fila CIERRE
    rc = 3
    _write_momento_cell(mt.cell(rc, 0), "CIERRE:",
        "Evaluación (Reflexión sobre lo aprendido)\nAcciones de reforzamiento o indagación",
        str(doc_v1.momentos.cierre.tiempoMinutos))
    _write_vertical_cell(mt.cell(rc, 1), "MOTIVACION")
    _write_vertical_cell(mt.cell(rc, 3), "EVALUACION")

    cell_cie = mt.cell(rc, 2)
    set_cell_background(cell_cie, 'FFFFFF')
    set_cell_margins(cell_cie, top=100, bottom=100, left=140, right=140)
    cell_cie.text = ""

    if doc_v1.momentos.cierre.procesos:
        for proc in _ordered_processes(doc_v1.momentos.cierre):
            plbl = cell_cie.add_paragraph()
            plbl.paragraph_format.space_before = Pt(4)
            rlbl = plbl.add_run(proc.titulo + ":")
            rlbl.bold = True
            rlbl.font.size = Pt(9.5)
            append_html_to_cell_or_paragraph(cell_cie, proc.contenido.value, default_font_size=9.5)
    else:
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
                rb.font.color.rgb = PRIMARY_RGB
                append_html_to_cell_or_paragraph(p, item, default_font_size=9.5)

    set_table_col_widths_and_indent(mt, _MOM_TWIPS, indent_twip=-289)

    # ── JUEGO LIBRE EN LOS SECTORES (INICIAL) ──
    jls = doc_v1.juegoLibreSectores
    if jls:
        doc.add_paragraph().paragraph_format.space_before = Pt(8)
        jls_header = doc.add_table(rows=1, cols=1)
        jls_header.autofit = False
        add_table_borders_black(jls_header)
        set_cell_text_white_bold(jls_header.cell(0, 0), "JUEGO LIBRE EN LOS SECTORES", font_size_pt=10)
        set_cell_background(jls_header.cell(0, 0), '27AE60')
        set_cell_margins(jls_header.cell(0, 0), top=100, bottom=100, left=180, right=180)
        set_table_col_widths_and_indent(jls_header, [9749], indent_twip=0)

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
            set_cell_background(jls_tbl.cell(ri, 0), 'D5F5E3')
            set_cell_margins(jls_tbl.cell(ri, 0), top=80, bottom=80, left=120, right=120)
            p_lbl = jls_tbl.cell(ri, 0).paragraphs[0]
            r_lbl = p_lbl.add_run(label)
            r_lbl.bold = True
            r_lbl.font.size = Pt(8.5)
            r_lbl.font.color.rgb = RGBColor(30, 41, 59)

            set_cell_background(jls_tbl.cell(ri, 1), 'F2F2F2')
            set_cell_margins(jls_tbl.cell(ri, 1), top=80, bottom=80, left=120, right=120)
            append_html_to_cell_or_paragraph(jls_tbl.cell(ri, 1), content, default_font_size=8.5)

        set_table_col_widths_and_indent(jls_tbl, [2592, 7157], indent_twip=0)

    # ── FIRMAS ──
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
    rnd = pfd.add_run((meta.docente or "Docente de la Sesión") + "\n")
    rnd.bold = True
    rnd.font.size = Pt(9.5)
    rcd = pfd.add_run("Docente de la Sesión")
    rcd.font.size = Pt(8.5)

    pfs = ft.cell(0, 1).paragraphs[0]
    pfs.alignment = WD_ALIGN_PARAGRAPH.CENTER
    pfs.add_run("_______________________________\n").bold = True
    rns = pfs.add_run((meta.director or "Director de la I.E.") + "\n")
    rns.bold = True
    rns.font.size = Pt(9.5)
    rcs = pfs.add_run("Director de la I.E.")
    rcs.font.size = Pt(8.5)

    # ── FICHA DE TRABAJO ──
    ficha = doc_v1.fichaTrabajo
    if ficha and (ficha.titulo or ficha.indicaciones or ficha.actividades):
        f_sec = doc.add_section(WD_SECTION.NEW_PAGE)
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
        append_mixed_text(p_ft_t, "Actividad: " + uppercase_prose(ficha.titulo or "FICHA DE TRABAJO"),
                          bold=True, font_size=12, font_color=ACCENT_RGB)

        if ficha.indicaciones:
            p_ft_ind = doc.add_paragraph()
            p_ft_ind.paragraph_format.space_after = Pt(12)
            p_ft_ind.paragraph_format.line_spacing = 1.15
            p_ft_ind.add_run("Indicaciones: ").bold = True
            p_ft_ind.runs[0].font.size = Pt(9.5)
            append_mixed_text(p_ft_ind, ficha.indicaciones, font_size=9.5, italic=True)

        act_html = ficha.actividades or ""
        if not re.search(r'</?(?:p|div|span|h[1-6]|ul|ol|li|table|tr|td|th|strong|em|b|i|br)\b', act_html, re.IGNORECASE):
            act_html = '<p>' + escape(act_html) + '</p>'
        soup_act = BeautifulSoup(protect_math_html(act_html), 'html.parser')

        def add_act_element(element, is_bold=False, is_italic=False, list_style=None, depth=0):
            if depth > 40:
                return
            if isinstance(element, NavigableString) and str(element).strip():
                p = doc.add_paragraph()
                append_mixed_text(p, str(element), font_size=9.5)
            if isinstance(element, Tag):
                if element.name in ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']:
                    p = doc.add_paragraph()
                    p.paragraph_format.space_before = Pt(10)
                    p.paragraph_format.space_after = Pt(4)
                    append_mixed_text(p, element.get_text().strip(), bold=True, font_size=11)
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
                        rb.font.color.rgb = PRIMARY_RGB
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
                                            append_html_to_cell_or_paragraph(p_cell, f"<strong>{escape(cell_h.get_text())}</strong>")
                                        else:
                                            append_html_to_cell_or_paragraph(p_cell, str(cell_h))
                else:
                    for child in element.children:
                        add_act_element(child, is_bold, is_italic, list_style, depth + 1)

        for child in soup_act.children:
            add_act_element(child)

    # ── LISTA DE COTEJO ──
    alumnos = doc_v1.listaCotejo.alumnos if doc_v1.listaCotejo else []
    checklist_tables = []
    criterios = doc_v1.listaCotejo.criterios if (doc_v1.listaCotejo and doc_v1.listaCotejo.criterios) else criterios_documento
    # The reference template keeps its four-criterion checklist in portrait,
    # with a stable 10-column grid. It is much more legible than the previous
    # landscape table for the normal 1–4 criterion session.
    if criterios and len(criterios) <= 4:
        doc.add_page_break()
        checklist_title = doc.add_paragraph()
        checklist_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
        checklist_title.paragraph_format.space_after = Pt(6)
        title_run = checklist_title.add_run("LISTA DE COTEJO")
        title_run.bold = True
        title_run.font.size = Pt(12)
        roster_size = max(30, len(alumnos))
        lct = doc.add_table(rows=2 + roster_size, cols=10)
        checklist_tables.append(lct)
        lct.autofit = False
        add_table_borders_black(lct)

        # First two columns are row-spanned; each criterion owns a Sí / No pair.
        lct.cell(0, 0).merge(lct.cell(1, 0))
        lct.cell(0, 1).merge(lct.cell(1, 1))
        lct.cell(0, 0).text = "N°"
        lct.cell(0, 1).text = "APELLIDOS Y NOMBRES"
        checklist_criteria = list(criterios[:4]) + [""] * (4 - len(criterios[:4]))
        for criterion_index, criterion in enumerate(checklist_criteria):
            column = 2 + criterion_index * 2
            lct.cell(0, column).merge(lct.cell(0, column + 1))
            lct.cell(0, column).text = ""
            append_mixed_text(lct.cell(0, column).paragraphs[0], criterion or "", font_size=7.5, bold=True)
            lct.cell(1, column).text = "SÍ" if criterion else ""
            lct.cell(1, column + 1).text = "NO" if criterion else ""

        for row_index in range(roster_size):
            row = 2 + row_index
            student = alumnos[row_index] if row_index < len(alumnos) else ""
            lct.cell(row, 0).text = str(row_index + 1)
            lct.cell(row, 1).text = "" if student.startswith("Estudiante ") else student

        for row_index, row in enumerate(lct.rows):
            for cell in row.cells:
                set_cell_margins(cell, top=35, bottom=35, left=35, right=35)
                paragraph = cell.paragraphs[0]
                paragraph.paragraph_format.space_before = Pt(0)
                paragraph.paragraph_format.space_after = Pt(0)
                paragraph.paragraph_format.line_spacing = 1.0
                paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
                for run in paragraph.runs:
                    run.font.size = Pt(7.5 if row_index < 2 else 8)
                    run.bold = row_index < 2
            if row_index < 2:
                _set_repeat_table_header(row)
            else:
                _keep_row_together(row)
        set_table_col_widths_and_indent(
            lct, [400, 4562, 992, 709, 709, 708, 851, 709, 850, 607], indent_twip=-289
        )

    # Keep the flexible landscape variant only when the schema genuinely needs
    # more than the four columns present in the official reference template.
    if criterios and len(criterios) > 4:
        lc_sec = doc.add_section(WD_SECTION.NEW_PAGE)
        lc_sec.orientation = WD_ORIENT.LANDSCAPE
        lc_sec.page_width = Inches(11.69)
        lc_sec.page_height = Inches(8.27)
        lc_sec.top_margin = Inches(0.6)
        lc_sec.bottom_margin = Inches(0.6)
        lc_sec.left_margin = Inches(0.6)
        lc_sec.right_margin = Inches(0.6)

        # Ancho útil exacto de A4 horizontal con márgenes de 0.6 pulgadas.
        # Todas las tablas de evaluación comparten esta geometría para quedar
        # alineadas y ocupar la página completa.
        _LANDSCAPE_TWIPS = 15106
        _CHECK_NUMBER_TWIPS = 504
        _CHECK_STUDENT_TWIPS = 3168

        lc_tbl = doc.add_table(rows=1, cols=1)
        lc_tbl.autofit = False
        lc_tbl.rows[0].cells[0].width = Inches(10.49)
        add_table_borders_black(lc_tbl)
        set_cell_text_white_bold(lc_tbl.cell(0, 0), "LISTA DE COTEJO DE EVALUACION FORMATIVA", font_size_pt=12)
        set_cell_background(lc_tbl.cell(0, 0), '2C3E50')
        set_cell_margins(lc_tbl.cell(0, 0), top=120, bottom=120, left=180, right=180)
        set_table_col_widths_and_indent(lc_tbl, [_LANDSCAPE_TWIPS], indent_twip=0)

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
        lch_tbl.cell(0, 1).paragraphs[0].add_run(f"{meta.institucion or 'IE'} / {meta.area or 'Área'}")

        set_cell_background(lch_tbl.cell(0, 2), PEACH)
        set_cell_margins(lch_tbl.cell(0, 2), top=80, bottom=80, left=120, right=120)
        lch_tbl.cell(0, 2).paragraphs[0].add_run("Grado / Seccion").bold = True
        lch_tbl.cell(0, 2).paragraphs[0].runs[0].font.size = Pt(8.5)

        set_cell_background(lch_tbl.cell(0, 3), GRAY_VAL)
        set_cell_margins(lch_tbl.cell(0, 3), top=80, bottom=80, left=120, right=120)
        lch_tbl.cell(0, 3).paragraphs[0].add_run(f"{meta.grado or ''} \"{meta.seccion or ''}\"")

        _CHECK_INFO_TWIPS = [2160, 6480, 2160, 4306]
        set_table_col_widths_and_indent(lch_tbl, _CHECK_INFO_TWIPS, indent_twip=0)

        doc.add_paragraph().paragraph_format.space_before = Pt(8)

        num_cols = 2 + len(criterios) * 2
        roster_size = max(30, len(alumnos))
        lct = doc.add_table(rows=2 + roster_size, cols=num_cols)
        checklist_tables.append(lct)
        lct.autofit = False
        add_table_borders_black(lct)

        lct.cell(0, 0).merge(lct.cell(1, 0))
        lct.cell(0, 1).merge(lct.cell(1, 1))
        lct.cell(0, 0).text = "N°"
        lct.cell(0, 1).text = "APELLIDOS Y NOMBRES"

        for ci, crit in enumerate(criterios):
            sc = 2 + ci * 2
            lct.cell(0, sc).merge(lct.cell(0, sc + 1))
            append_mixed_text(lct.cell(0, sc).paragraphs[0], f"Criterio {ci + 1}: {crit}", font_size=7.5, bold=True)
            lct.cell(1, sc).paragraphs[0].text = "SI"
            lct.cell(1, sc + 1).paragraphs[0].text = "NO"

        CRIT_COLORS = ['D9E1F2', 'FADBD8', 'D5F5E3', 'FCF3CF', 'FDE8D8', 'E8DAEF']
        SUBCRIT_COLORS = ['BDD7EE', 'FADBD8', 'A9DFBF', 'F9E79F', 'FAD7A0', 'D7BDE2']

        criterion_columns = len(criterios) * 2
        remaining_twips = _LANDSCAPE_TWIPS - _CHECK_NUMBER_TWIPS - _CHECK_STUDENT_TWIPS
        criterion_base, criterion_extra = divmod(remaining_twips, criterion_columns)
        criterion_twips = [
            criterion_base + (1 if index < criterion_extra else 0)
            for index in range(criterion_columns)
        ]
        checklist_widths = [_CHECK_NUMBER_TWIPS, _CHECK_STUDENT_TWIPS, *criterion_twips]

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

        _lcfmt(lct.cell(0, 0), _CHECK_NUMBER_TWIPS / 1440, 8.5, bold=True, ctr=True, bg='FFF2CC')
        _lcfmt(lct.cell(0, 1), _CHECK_STUDENT_TWIPS / 1440, 8.5, bold=True, ctr=False, bg='FFF2CC')
        for ci, crit in enumerate(criterios):
            sc = 2 + ci * 2
            pair_width_in = (criterion_twips[ci * 2] + criterion_twips[ci * 2 + 1]) / 1440
            _lcfmt(lct.cell(0, sc), pair_width_in, 7.5, bold=True, ctr=True, bg=CRIT_COLORS[ci % len(CRIT_COLORS)])
            _lcfmt(lct.cell(1, sc), criterion_twips[ci * 2] / 1440, 8, bold=True, ctr=True, bg=SUBCRIT_COLORS[ci % len(SUBCRIT_COLORS)])
            _lcfmt(lct.cell(1, sc + 1), criterion_twips[ci * 2 + 1] / 1440, 8, bold=True, ctr=True, bg=SUBCRIT_COLORS[ci % len(SUBCRIT_COLORS)])
        for ri in range(roster_size):
            stud = alumnos[ri] if ri < len(alumnos) else ""
            rn = 2 + ri
            lct.cell(rn, 0).text = str(ri + 1)
            lct.cell(rn, 1).text = "" if stud.startswith("Estudiante ") else stud
            _lcfmt(lct.cell(rn, 0), _CHECK_NUMBER_TWIPS / 1440, 8.5, bold=True, ctr=True)
            _lcfmt(lct.cell(rn, 1), _CHECK_STUDENT_TWIPS / 1440, 8.5, bold=False, ctr=False)
            for ci in range(len(criterios)):
                sc = 2 + ci * 2
                _lcfmt(lct.cell(rn, sc), criterion_twips[ci * 2] / 1440, 8, ctr=True)
                _lcfmt(lct.cell(rn, sc + 1), criterion_twips[ci * 2 + 1] / 1440, 8, ctr=True)

        _set_repeat_table_header(lct.rows[0])
        _set_repeat_table_header(lct.rows[1])
        for row in lct.rows[2:]:
            _keep_row_together(row)
        set_table_col_widths_and_indent(lct, checklist_widths, indent_twip=0)

    _apply_presentation(doc, doc_v1)
    # Evaluation grids need writing rows, not the narrative's paragraph leading.
    for checklist in checklist_tables:
        for row in checklist.rows:
            for cell in row.cells:
                set_cell_margins(cell, top=30, bottom=30, left=60, right=60)
                for paragraph in cell.paragraphs:
                    paragraph.paragraph_format.space_before = Pt(0)
                    paragraph.paragraph_format.space_after = Pt(0)
                    paragraph.paragraph_format.line_spacing = 1.0
    _compact_empty_paragraphs(doc)
    stream = io.BytesIO()
    doc.save(stream)
    stream.seek(0)
    return stream
