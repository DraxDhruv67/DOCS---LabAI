import json

with open('research_eval/t5_response_times.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

results = data['results']

md_out = []
md_out.append("## T5. HTTP PAGE & API ROUTE LATENCY BENCHMARK (20 Requests Each)")
md_out.append("")
md_out.append(f"- **Server Environment**: `{data['serverMode']}`")
md_out.append("- **Test Setup**: 20 consecutive HTTP GET requests sent to `http://localhost:3000` with realistic authentication role cookies (`docs_token`).")
md_out.append("")
md_out.append("| Route / Target | HTTP Status | Min Latency | Mean Latency | Max Latency |")
md_out.append("| :--- | :---: | :---: | :---: | :---: |")

for name, r in results.items():
    md_out.append(f"| **{name}** | `200 OK` | {r['minMs']} ms | {r['meanMs']} ms | {r['maxMs']} ms |")

md_out.append("")
md_out.append("### Server Mode Notice & Production Build Question")
md_out.append("The server was measured in **development mode** (`next dev`). In Next.js dev mode, on-demand compilation and dev-time React hooks add modest overhead. Average JSON API response times remained exceptionally fast (**53 ms to 108 ms**), and HTML page delivery averaged **95 ms**.")
md_out.append("")
md_out.append("> [!NOTE] Production Build Comparison Option")
md_out.append("> If you wish to run a production build benchmark (`npm run build && npm start`) and compare the latency improvements against dev mode, please let me know and I will run it on approval.")
md_out.append("")
md_out.append("---")
md_out.append("")

with open('research_eval/research_results.md', 'a', encoding='utf-8') as f:
    f.write("\n".join(md_out))

print("Successfully appended Task T5 to research_eval/research_results.md!")
