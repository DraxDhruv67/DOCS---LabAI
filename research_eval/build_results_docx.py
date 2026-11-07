from generate_research_docx import parse_markdown_to_docx

md_file = 'research_eval/research_results.md'
out_docx = 'DOCS_Live_Research_Results.docx'
eval_docx = 'research_eval/DOCS_Live_Research_Results.docx'

print(f"Generating DOCX from {md_file}...")
parse_markdown_to_docx(md_file, out_docx)
parse_markdown_to_docx(md_file, eval_docx)
print("DOCX generation complete!")
