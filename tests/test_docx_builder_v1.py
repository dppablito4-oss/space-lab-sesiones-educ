"""
Test DOCX Builder v1 — Verifica la generación nativa de documentos .docx desde SessionDocumentV1.
Ejecutar: python tests/test_docx_builder_v1.py
"""
import os
import sys
import json
import io
import zipfile
from xml.etree import ElementTree as ET

# Force UTF-8 on Windows
if sys.platform.startswith('win'):
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
        sys.stderr.reconfigure(encoding='utf-8', errors='replace')
    except Exception:
        pass

TEST_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(TEST_DIR)
sys.path.insert(0, os.path.join(ROOT_DIR, 'backend'))

from docx import Document
from models.session_document import SessionDocumentV1
from docx_builder_v1 import build_docx_from_v1
try:
    import pytest
    _mark_parametrize = pytest.mark.parametrize
except ImportError:
    def _mark_parametrize(*_args, **_kwargs):
        def _decorator(fn):
            return fn
        return _decorator
from docx.oxml.ns import qn


@_mark_parametrize('fixture_filename', [
    'secundaria-matematica-polya.v1.json',
    'inicial.v1.json',
    'primaria-con-ficha.v1.json',
])
def test_fixture_docx(fixture_filename: str):
    """Carga un fixture v1 y genera un documento DOCX válido."""
    print(f"\nGenerando DOCX para: {fixture_filename}...")
    fixture_path = os.path.join(TEST_DIR, 'fixtures', fixture_filename)

    with open(fixture_path, 'r', encoding='utf-8') as f:
        data = json.load(f)

    doc_v1 = SessionDocumentV1(**data)
    docx_stream = build_docx_from_v1(doc_v1)

    assert isinstance(docx_stream, io.BytesIO), "Debe devolver io.BytesIO"
    size = docx_stream.getbuffer().nbytes
    assert size > 5000, f"El archivo DOCX debe tener al menos 5KB (generado: {size} bytes)"

    # Validar que python-docx puede reabrir el stream sin errores
    docx_stream.seek(0)
    reloaded_doc = Document(docx_stream)
    assert len(reloaded_doc.tables) >= 5, f"Debe tener al menos 5 tablas principales (tiene {len(reloaded_doc.tables)})"
    assert any(p.text.startswith("SESIÓN DE APRENDIZAJE N°") for p in reloaded_doc.paragraphs), (
        "Debe incluir el encabezado oficial de sesión antes de las tablas"
    )

    print(f"  ✓ {fixture_filename}: DOCX generado exitosamente ({size} bytes, {len(reloaded_doc.tables)} tablas)")


def test_custom_presentation_tokens():
    fixture_path = os.path.join(TEST_DIR, 'fixtures', 'secundaria-matematica-polya.v1.json')
    with open(fixture_path, 'r', encoding='utf-8') as f:
        data = json.load(f)
    data['presentation'] = {
        'preset': 'moderno', 'primaryColor': '#334155', 'accentColor': '#0F766E',
        'headerBackground': '#CCFBF1', 'fontFamily': 'Calibri', 'fontSizePt': 11,
        'cellPadding': 'comfortable', 'lineHeight': 1.3,
    }
    output = build_docx_from_v1(SessionDocumentV1(**data))
    rendered = Document(output)

    fills = {
        node.get(qn('w:fill'))
        for table in rendered.tables
        for node in table._tbl.xpath('.//w:shd')
    }
    borders = {
        node.get(qn('w:color'))
        for table in rendered.tables
        for node in table._tbl.xpath('.//w:tblBorders/*')
    }
    fonts = {
        run.font.name
        for table in rendered.tables
        for row in table.rows
        for cell in row.cells
        for paragraph in cell.paragraphs
        for run in paragraph.runs
        if run.text.strip()
    }
    assert 'CCFBF1' in fills, 'El fondo de cabecera personalizado debe llegar a Word'
    assert borders == {'334155'}, f'Los bordes deben usar el color primario: {borders}'
    assert fonts == {'Calibri'}, f'Todas las fuentes deben usar Calibri: {fonts}'


def test_template_fidelity_and_content_coverage():
    fixture_path = os.path.join(TEST_DIR, 'fixtures', 'secundaria-matematica-polya.v1.json')
    with open(fixture_path, 'r', encoding='utf-8') as f:
        data = json.load(f)
    data['listaCotejo']['alumnos'] = []

    output = build_docx_from_v1(SessionDocumentV1(**data))
    raw = output.getvalue()
    rendered = Document(io.BytesIO(raw))
    all_text = ' '.join(
        node.text or ''
        for node in rendered._element.body.iter()
        if node.tag == qn('w:t')
    )

    assert abs(rendered.sections[0].page_width.inches - 8.27) < 0.01
    assert abs(rendered.sections[0].page_height.inches - 11.69) < 0.01
    assert rendered.sections[0].header._element.xpath('.//w:drawing | .//w:pict'), (
        'Debe conservar el encabezado institucional de la plantilla'
    )
    for expected in (
        data['metadata']['dre'], data['metadata']['ugel'], data['metadata']['director'],
        data['proposito']['desempeno'], data['evaluacion']['criterioConsolidado'],
        data['momentos']['desarrollo']['procesos'][0]['titulo']
    ):
        assert expected.casefold() in all_text.casefold(), f'Contenido v1 perdido en DOCX: {expected!r}'

    checklist = next(table for table in rendered.tables if len(table.columns) == 10)
    assert len(checklist.rows) == 32, 'Debe crear 30 filas vacías aunque no haya nómina'
    assert checklist.rows[0]._tr.xpath('./w:trPr/w:tblHeader')
    assert checklist.rows[1]._tr.xpath('./w:trPr/w:tblHeader')

    moments = next(
        table for table in rendered.tables
        if table.cell(0, 0).text.strip() == 'MOMENTOS DE LA SESIÓN'
    )
    assert moments.rows[0]._tr.xpath('./w:trPr/w:tblHeader'), (
        'El encabezado de momentos debe repetirse cuando la tabla continúa en otra página'
    )
    assert all(
        not row._tr.xpath('./w:trPr/w:cantSplit')
        for row in moments.rows[1:]
    ), 'Las filas extensas de momentos deben poder continuar en la página siguiente'

    purposes = next(
        table for table in rendered.tables
        if table.cell(0, 0).text.strip() == 'PROPÓSITOS DE APRENDIZAJE'
    )
    spacer_after_purposes = purposes._tbl.getnext()
    assert not spacer_after_purposes.xpath('.//w:br[@w:type="page"]'), (
        'Competencias transversales debe continuar en el espacio disponible, sin salto forzado'
    )

    with zipfile.ZipFile(io.BytesIO(raw)) as package:
        xml_parts = b'\n'.join(
            package.read(name) for name in package.namelist() if name.endswith('.xml')
        )
        for private_sample in (b'Edward Lenin', b'ALAYA TRIGOSO', b'TRANSFORMACIONES GEOM'):
            assert private_sample not in xml_parts, 'La plantilla sanitizada filtró datos de ejemplo'

        styles_root = ET.fromstring(package.read('word/styles.xml'))
        document_root = ET.fromstring(package.read('word/document.xml'))
        ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
        declared = {
            node.attrib[qn('w:styleId')]
            for node in styles_root.findall('w:style', ns)
        }
        referenced = {
            node.attrib[qn('w:val')]
            for selector in ('.//w:pStyle', './/w:rStyle', './/w:tblStyle')
            for node in document_root.findall(selector, ns)
            if qn('w:val') in node.attrib
        }
        assert referenced <= declared, f'Estilos OOXML faltantes: {sorted(referenced - declared)}'


def test_landscape_checklist_uses_full_page_width():
    fixture_path = os.path.join(TEST_DIR, 'fixtures', 'secundaria-matematica-polya.v1.json')
    with open(fixture_path, 'r', encoding='utf-8') as f:
        data = json.load(f)
    data['listaCotejo']['criterios'] = [
        f'Criterio amplio de evaluación número {index}' for index in range(1, 6)
    ]

    output = build_docx_from_v1(SessionDocumentV1(**data))
    rendered = Document(output)
    checklist = next(table for table in rendered.tables if len(table.columns) == 12)
    grid_widths = [
        int(column.get(qn('w:w')))
        for column in checklist._tbl.tblGrid.findall(qn('w:gridCol'))
    ]

    from docx.enum.section import WD_ORIENT
    assert rendered.sections[-1].orientation == WD_ORIENT.LANDSCAPE
    assert sum(grid_widths) == 15106
    table_width = checklist._tbl.tblPr.find(qn('w:tblW'))
    table_indent = checklist._tbl.tblPr.find(qn('w:tblInd'))
    assert int(table_width.get(qn('w:w'))) == 15106
    assert table_indent.get(qn('w:w')) == '0'
    assert min(grid_widths[2:]) >= 1100, 'Las columnas Sí/No no deben quedar comprimidas'
    assert 'N°' in checklist.cell(0, 0).text
    assert 'APELLIDOS Y NOMBRES' in checklist.cell(0, 1).text.upper()


def test_block3_docx_hardening():
    from docx_builder import append_html_to_cell_or_paragraph, format_latex_to_unicode, set_cell_background, set_cell_margins
    fixture_path = os.path.join(TEST_DIR, 'fixtures', 'secundaria-matematica-polya.v1.json')
    with open(fixture_path, 'r', encoding='utf-8') as f:
        data = json.load(f)

    # XML 1.0 control chars stripped without corrupting output.
    data['metadata']['titulo'] = 'Sesión\x00\x0b\x0c Limpia'
    data['momentos']['desarrollo']['procesos'][0]['contenido']['value'] = (
        '<p>Texto\x01 válido con https://example.com/a_b_c y foo_bar.</p>'
        '<ol><li>Primero</li><li>Segundo</li></ol>'
        '<table><tr><th>Col</th></tr><tr><td>Val</td></tr></table>'
    )
    data['fichaTrabajo'] = {
        'titulo': '',
        'indicaciones': 'Resuelve los ejercicios.',
        'actividades': '<p>Actividad sin título explícito.</p>',
    }
    data['presentation'] = {
        'preset': 'moderno', 'primaryColor': '#334155', 'accentColor': '#0F766E',
        'headerBackground': '#CCFBF1', 'fontFamily': 'Calibri', 'fontSizePt': 12,
        'cellPadding': 'comfortable', 'lineHeight': 1.2,
    }
    output = build_docx_from_v1(SessionDocumentV1(**data))
    rendered = Document(output)

    all_text = ' '.join(
        node.text or '' for node in rendered._element.body.iter() if node.tag == qn('w:t')
    )
    assert 'https://example.com/a_b_c' in all_text
    assert 'foo_bar' in all_text
    assert 'FICHA DE TRABAJO' in all_text
    assert 'Actividad sin título explícito.' in all_text
    assert '1.' in all_text and 'Primero' in all_text and '2.' in all_text and 'Segundo' in all_text
    assert 'Col' in all_text and 'Val' in all_text

    # No duplicate w:shd or w:tcMar per cell tcPr.
    doc = Document()
    table = doc.add_table(rows=1, cols=1)
    cell = table.cell(0, 0)
    set_cell_background(cell, 'FF0000')
    set_cell_background(cell, '00FF00')
    set_cell_margins(cell, top=10, bottom=10, left=10, right=10)
    set_cell_margins(cell, top=20, bottom=20, left=20, right=20)
    tc_pr = cell._tc.tcPr
    assert len(tc_pr.findall(qn('w:shd'))) == 1
    assert len(tc_pr.findall(qn('w:tcMar'))) == 1
    assert tc_pr.find(qn('w:shd')).get(qn('w:fill')) == '00FF00'

    # Merged cells must not scale font sizes multiple times.
    max_pt = max(
        (
            run.font.size.pt
            for t in rendered.tables
            for row in t.rows
            for c in row.cells
            for p in c.paragraphs
            for run in p.runs
            if run.font.size is not None and run.text.strip()
        ),
        default=0,
    )
    assert max_pt <= 18.0, f'Merged cell font unexpectedly bloated to {max_pt}pt'

    # Non-math underscores/carets untouched in prose/URLs; \leftarrow typo fixed.
    assert 'https://example.com/a_b_c' in format_latex_to_unicode('https://example.com/a_b_c')
    assert 'foo_bar' in format_latex_to_unicode('foo_bar')
    assert '←' in format_latex_to_unicode(r'a \leftarrow b')

    # <ol> and nested <table> render cleanly inside a cell.
    doc2 = Document()
    t2 = doc2.add_table(rows=1, cols=1)
    append_html_to_cell_or_paragraph(
        t2.cell(0, 0), '<ol><li>Uno</li><li>Dos</li></ol><table><tr><td>C1</td></tr></table>'
    )
    joined = ' '.join(n.text or '' for n in t2._tbl.iter() if n.tag == qn('w:t'))
    assert 'Uno' in joined and 'Dos' in joined and 'C1' in joined


if __name__ == '__main__':
    print("=" * 60)
    print("TEST DOCX BUILDER V1 — SessionDocument v1 → .docx")
    print("=" * 60)

    test_fixture_docx('secundaria-matematica-polya.v1.json')
    test_fixture_docx('inicial.v1.json')
    test_fixture_docx('primaria-con-ficha.v1.json')
    test_custom_presentation_tokens()
    test_template_fidelity_and_content_coverage()
    test_landscape_checklist_uses_full_page_width()
    test_block3_docx_hardening()

    print("\n" + "=" * 60)
    print(">>> TODOS LOS TESTS DE DOCX BUILDER V1 PASARON EXITOSAMENTE <<<")
    print("=" * 60)
