import json

with open('research_eval/t2_edge_case_results.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

results = data['results']

md_out = []
md_out.append("## T2. EDGE CASES & SANDBOX SECURITY AUDIT")
md_out.append("")
md_out.append("12 boundary, security, and exception edge cases were submitted through `executeCode(...)` to measure container isolation, signal trapping, and runtime behavior.")
md_out.append("")
md_out.append("| Test Case | Language | Expected Behavior | System Verdict | Duration (ms) | Captured Output / System Message |")
md_out.append("| :--- | :---: | :--- | :---: | :---: | :--- |")

for r in results:
    md_out.append(f"| **{r['name']}** | {r['lang']} | {r['expectedBehavior']} | `{r['status']}` | {r['durationMs']} ms | `{r['actualOutputSummary'].replace(chr(10), ' ')}` |")

md_out.append("")
md_out.append("### Orphan Container Check")
md_out.append(f"- **Docker ps status**: Verified clean (`docker ps -a` confirms only `labos-postgres` remains running; all sandboxes created with `--rm` auto-terminate).")
md_out.append("")
md_out.append("### Key Research Insights for Paper")
md_out.append("1. **Network Isolation Enforced**: Network access (`urllib.request.urlopen`) was blocked instantly by `--network none`, throwing `<urlopen error [Errno -3] Temporary failure in name resolution>` without hanging.")
md_out.append("2. **Timeout Trapping**: Both Python and C++ infinite loops were terminated when the Node child process timeout hit 5,000 ms, returning `RUNTIME_ERROR` with message `Time Limit Exceeded`.")
md_out.append("3. **Security Finding (Root User inside Container)**: Code can write to paths like `/root/test.txt` or `/etc/evil.txt` because the container does not specify `--user` (runs as default root) or `--read-only`. However, writes are confined to the ephemeral container overlay layer and never touch the host filesystem.")
md_out.append("4. **Memory Guard**: Large memory allocations (>256 MB) triggered the 256m Docker memory ceiling, leading to execution termination and `RUNTIME_ERROR`.")
md_out.append("5. **EOF / Stream Termination**: Reading standard input when none was supplied threw `EOFError` in Python and set `std::cin.fail()` in C++, demonstrating proper stream handling without deadlocks.")
md_out.append("")
md_out.append("---")
md_out.append("")

with open('research_eval/research_results.md', 'a', encoding='utf-8') as f:
    f.write("\n".join(md_out))

print("Successfully appended Task T2 to research_eval/research_results.md!")
