"""
Markdown to Professional DOCX Generator for DOCS Research Evaluation Report
Converts research_eval/research_answers.md into:
1. DOCS_Research_Paper_Evaluation.docx (in project root)
2. research_eval/DOCS_Research_Paper_Evaluation.docx (in research_eval/)
"""

import os
import re
import docx
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import parse_xml, OxmlElement
from docx.oxml.ns import nsdecls, qn

def set_cell_background(cell, fill_hex):
    tcPr = cell._tc.get_or_add_tcPr()
    # Remove existing shd if any
    for child in list(tcPr):
        if child.tag.endswith('shd'):
            tcPr.remove(child)
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    tcPr.append(shd)

def set_cell_margins(cell, top=100, bottom=100, left=150, right=150):
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = parse_xml(f'''
        <w:tcMar {nsdecls("w")}>
            <w:top w:w="{top}" w:type="dxa"/>
            <w:bottom w:w="{bottom}" w:type="dxa"/>
            <w:left w:w="{left}" w:type="dxa"/>
            <w:right w:w="{right}" w:type="dxa"/>
        </w:tcMar>
    ''')
    tcPr.append(tcMar)

def set_cell_borders(cell, top=None, bottom=None, left=None, right=None):
    tcPr = cell._tc.get_or_add_tcPr()
    for child in list(tcPr):
        if child.tag.endswith('tcBorders'):
            tcPr.remove(child)
    
    borders = []
    for side, cfg in [('top', top), ('bottom', bottom), ('left', left), ('right', right)]:
        if cfg:
            val, sz, space, col = cfg
            borders.append(f'<w:{side} w:val="{val}" w:sz="{sz}" w:space="{space}" w:color="{col}"/>')
        else:
            borders.append(f'<w:{side} w:val="none"/>')
            
    tcBorders = parse_xml(f'<w:tcBorders {nsdecls("w")}>{"".join(borders)}</w:tcBorders>')
    tcPr.append(tcBorders)

def sanitize_xml(text):
    if not text:
        return ""
    # Filter out control characters that violate XML 1.0 specification
    return re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x84\x86-\x9f]', '', text)

def add_styled_runs(p, text, default_color=None, default_size=Pt(10.5), is_code=False):
    """Parses bold, italic, inline code, and status highlights within text."""
    text = sanitize_xml(text)
    if is_code:
        run = p.add_run(text)
        run.font.name = 'Consolas'
        run.font.size = Pt(9)
        run.font.color.rgb = RGBColor(31, 41, 55)
        return

    # Pattern for **bold**, *italic*, and `inline code`
    pattern = re.compile(r'(\*\*.*?\*\*|\*.*?\*|`.*?`)')
    tokens = pattern.split(text)

    for token in tokens:
        if not token:
            continue
        bold = False
        italic = False
        code = False
        t = token

        if token.startswith('**') and token.endswith('**') and len(token) >= 4:
            bold = True
            t = token[2:-2]
        elif token.startswith('*') and token.endswith('*') and len(token) >= 2:
            italic = True
            t = token[1:-1]
        elif token.startswith('`') and token.endswith('`') and len(token) >= 2:
            code = True
            t = token[1:-1]

        run = p.add_run(t)
        run.bold = bold
        run.italic = italic

        if code:
            run.font.name = 'Consolas'
            run.font.size = Pt(9.5)
            run.font.color.rgb = RGBColor(180, 40, 40)
        else:
            run.font.name = 'Calibri'
            run.font.size = default_size
            if default_color:
                run.font.color.rgb = default_color
            else:
                run.font.color.rgb = RGBColor(33, 37, 41)

        # Highlight prominent research statuses
        clean_upper = t.strip().upper()
        if clean_upper in ("FOUND", "VERIFIED", "PASS", "PASSED"):
            run.bold = True
            run.font.color.rgb = RGBColor(16, 122, 60) # Emerald green
        elif clean_upper in ("PARTIAL", "PARTIALLY"):
            run.bold = True
            run.font.color.rgb = RGBColor(217, 119, 6) # Amber
        elif clean_upper in ("NOT IMPLEMENTED", "FAIL", "FAILED"):
            run.bold = True
            run.font.color.rgb = RGBColor(220, 38, 38) # Crimson
        elif clean_upper in ("NOT RUN", "SKIPPED"):
            run.bold = True
            run.font.color.rgb = RGBColor(147, 51, 234) # Purple
        elif clean_upper in ("NOT SURE", "DISCREPANCY"):
            run.bold = True
            run.font.color.rgb = RGBColor(234, 88, 12) # Dark Orange

def create_code_box(doc, code_lines):
    table = doc.add_table(rows=1, cols=1)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    
    cell = table.cell(0, 0)
    cell.width = Inches(6.5)
    set_cell_background(cell, "F8F9FA")
    set_cell_margins(cell, top=100, bottom=100, left=150, right=150)
    set_cell_borders(cell, 
                     top=('single', '4', '0', 'E2E8F0'),
                     bottom=('single', '4', '0', 'E2E8F0'),
                     left=('single', '18', '0', '3B82F6'), # Blue accent border
                     right=('single', '4', '0', 'E2E8F0'))

    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.line_spacing = 1.05

    for i, line in enumerate(code_lines):
        if i > 0:
            p = cell.add_paragraph()
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = 1.05
        add_styled_runs(p, line, is_code=True)

    # Empty paragraph after table for spacing
    sp = doc.add_paragraph()
    sp.paragraph_format.space_before = Pt(0)
    sp.paragraph_format.space_after = Pt(3)

def create_native_table(doc, table_rows):
    if not table_rows:
        return

    num_cols = max(len(row) for row in table_rows)
    # Pad rows to num_cols
    padded_rows = []
    for r in table_rows:
        if len(r) < num_cols:
            r = r + [''] * (num_cols - len(r))
        padded_rows.append(r[:num_cols])

    num_rows = len(padded_rows)
    table = doc.add_table(rows=num_rows, cols=num_cols)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False

    # Calculate equal widths across 6.5 inches printable area
    col_width = Inches(6.5 / max(num_cols, 1))

    for row_idx, row_data in enumerate(padded_rows):
        is_header = (row_idx == 0)
        is_even = (row_idx % 2 == 0)
        
        # Determine background fill
        if is_header:
            bg_fill = "1E3A8A" # Deep Navy
        elif is_even:
            bg_fill = "F8FAFC" # Off white / subtle tint
        else:
            bg_fill = "FFFFFF"

        table_row = table.rows[row_idx]
        
        for col_idx, cell_value in enumerate(row_data):
            cell = table_row.cells[col_idx]
            cell.width = col_width
            set_cell_background(cell, bg_fill)
            set_cell_margins(cell, top=80, bottom=80, left=100, right=100)
            set_cell_borders(cell,
                             top=('single', '4', '0', 'CBD5E1'),
                             bottom=('single', '4', '0', 'CBD5E1'),
                             left=('single', '4', '0', 'E2E8F0'),
                             right=('single', '4', '0', 'E2E8F0'))

            p = cell.paragraphs[0]
            p.paragraph_format.space_before = Pt(2)
            p.paragraph_format.space_after = Pt(2)
            p.paragraph_format.line_spacing = 1.1

            clean_val = sanitize_xml(cell_value.strip())
            if is_header:
                run = p.add_run(clean_val)
                run.bold = True
                run.font.name = 'Calibri'
                run.font.size = Pt(9.5)
                run.font.color.rgb = RGBColor(255, 255, 255)
            else:
                add_styled_runs(p, clean_val, default_size=Pt(9))

    # Space after table
    sp = doc.add_paragraph()
    sp.paragraph_format.space_before = Pt(0)
    sp.paragraph_format.space_after = Pt(4)

def parse_markdown_to_docx(md_path, docx_path):
    print(f"Reading markdown from: {md_path}")
    with open(md_path, 'r', encoding='utf-8') as f:
        lines = f.readlines()

    doc = Document()

    # Configure 1-inch margins
    sections = doc.sections
    for section in sections:
        section.top_margin = Inches(0.8)
        section.bottom_margin = Inches(0.8)
        section.left_margin = Inches(0.8)
        section.right_margin = Inches(0.8)

    # State variables
    in_code_block = False
    code_block_lines = []
    in_table = False
    table_lines = []

    def flush_table():
        nonlocal in_table, table_lines
        if in_table and table_lines:
            rows = []
            for tline in table_lines:
                # Remove leading and trailing pipe
                trimmed = tline.strip()
                if trimmed.startswith('|'):
                    trimmed = trimmed[1:]
                if trimmed.endswith('|'):
                    trimmed = trimmed[:-1]
                parts = [p.strip() for p in trimmed.split('|')]
                # Check if separator row (e.g., --- | :---: | ---)
                if all(re.match(r'^:?-+:?$', p) for p in parts if p):
                    continue
                rows.append(parts)
            if rows:
                create_native_table(doc, rows)
            table_lines = []
            in_table = False

    def flush_code():
        nonlocal in_code_block, code_block_lines
        if in_code_block and code_block_lines:
            create_code_box(doc, code_block_lines)
            code_block_lines = []
            in_code_block = False

    i = 0
    total_lines = len(lines)
    while i < total_lines:
        line = lines[i].rstrip('\r\n')
        stripped = line.strip()

        # 1. Code blocks
        if stripped.startswith('```'):
            if in_code_block:
                flush_code()
            else:
                flush_table()
                in_code_block = True
                code_block_lines = []
            i += 1
            continue

        if in_code_block:
            code_block_lines.append(line)
            i += 1
            continue

        # 2. Markdown tables
        if stripped.startswith('|') and stripped.endswith('|'):
            if not in_table:
                in_table = True
                table_lines = []
            table_lines.append(stripped)
            i += 1
            continue
        else:
            if in_table:
                flush_table()

        # 3. Blank lines
        if not stripped:
            i += 1
            continue

        # 4. Horizontal Rules
        if re.match(r'^-{3,}$', stripped) or re.match(r'^\*{3,}$', stripped):
            # Add visual separator
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(4)
            p.paragraph_format.space_after = Pt(4)
            r = p.add_run('_________________________________________________________________________________')
            r.font.name = 'Calibri'
            r.font.size = Pt(8)
            r.font.color.rgb = RGBColor(203, 213, 225)
            i += 1
            continue

        # 5. Headings
        if stripped.startswith('# '):
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(16)
            p.paragraph_format.space_after = Pt(6)
            p.paragraph_format.keep_with_next = True
            run = p.add_run(sanitize_xml(stripped[2:].strip()))
            run.bold = True
            run.font.name = 'Calibri'
            run.font.size = Pt(20)
            run.font.color.rgb = RGBColor(30, 58, 138) # Dark Navy
            i += 1
            continue

        if stripped.startswith('## '):
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(14)
            p.paragraph_format.space_after = Pt(4)
            p.paragraph_format.keep_with_next = True
            run = p.add_run(sanitize_xml(stripped[3:].strip()))
            run.bold = True
            run.font.name = 'Calibri'
            run.font.size = Pt(14)
            run.font.color.rgb = RGBColor(15, 118, 110) # Teal / Slate
            i += 1
            continue

        if stripped.startswith('### '):
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(10)
            p.paragraph_format.space_after = Pt(3)
            p.paragraph_format.keep_with_next = True
            run = p.add_run(sanitize_xml(stripped[4:].strip()))
            run.bold = True
            run.font.name = 'Calibri'
            run.font.size = Pt(11.5)
            run.font.color.rgb = RGBColor(31, 41, 55) # Charcoal
            i += 1
            continue

        if stripped.startswith('#### '):
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(8)
            p.paragraph_format.space_after = Pt(2)
            p.paragraph_format.keep_with_next = True
            run = p.add_run(sanitize_xml(stripped[5:].strip()))
            run.bold = True
            run.font.name = 'Calibri'
            run.font.size = Pt(10.5)
            run.font.color.rgb = RGBColor(75, 85, 99)
            i += 1
            continue

        # 6. Blockquotes
        if stripped.startswith('> '):
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Inches(0.3)
            p.paragraph_format.space_before = Pt(2)
            p.paragraph_format.space_after = Pt(2)
            p.paragraph_format.line_spacing = 1.15
            quote_text = stripped[2:].strip()
            add_styled_runs(p, quote_text, default_color=RGBColor(75, 85, 99), default_size=Pt(10))
            i += 1
            continue

        # 7. Unordered lists (- or *)
        bullet_match = re.match(r'^([\s]*)([-*])\s+(.*)$', line)
        if bullet_match:
            indent_spaces = len(bullet_match.group(1))
            bullet_text = bullet_match.group(3)
            p = doc.add_paragraph(style='List Bullet')
            p.paragraph_format.left_indent = Inches(0.25 + (indent_spaces // 2) * 0.2)
            p.paragraph_format.space_before = Pt(1)
            p.paragraph_format.space_after = Pt(2)
            p.paragraph_format.line_spacing = 1.15
            add_styled_runs(p, bullet_text)
            i += 1
            continue

        # 8. Numbered lists (e.g. 1. 2. A1. B2.)
        num_match = re.match(r'^([\s]*)(\d+\.|\w\d+\.)\s+(.*)$', line)
        if num_match:
            indent_spaces = len(num_match.group(1))
            num_prefix = num_match.group(2)
            item_text = num_match.group(3)
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Inches(0.25 + (indent_spaces // 2) * 0.2)
            p.paragraph_format.space_before = Pt(2)
            p.paragraph_format.space_after = Pt(2)
            p.paragraph_format.line_spacing = 1.15
            run_num = p.add_run(num_prefix + " ")
            run_num.bold = True
            run_num.font.name = 'Calibri'
            run_num.font.size = Pt(10.5)
            run_num.font.color.rgb = RGBColor(30, 58, 138)
            add_styled_runs(p, item_text)
            i += 1
            continue

        # 9. Normal paragraph
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(2)
        p.paragraph_format.space_after = Pt(3)
        p.paragraph_format.line_spacing = 1.15
        add_styled_runs(p, stripped)
        i += 1

    # Final flush if still in table or code block
    if in_code_block:
        flush_code()
    if in_table:
        flush_table()

    # Save to paths
    print(f"Saving DOCX to: {docx_path}")
    doc.save(docx_path)
    print("Save completed successfully.")

if __name__ == '__main__':
    md_file = 'research_eval/research_answers.md'
    root_docx = 'DOCS_Research_Paper_Evaluation.docx'
    eval_docx = 'research_eval/DOCS_Research_Paper_Evaluation.docx'
    
    parse_markdown_to_docx(md_file, root_docx)
    parse_markdown_to_docx(md_file, eval_docx)
