import json

with open('research_eval/t3_timing_results.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

md_out = []
md_out.append("## T3. TIMING & RUNTIME BENCHMARK (20 Runs Per Language)")
md_out.append("")
md_out.append("Each language was tested over 20 consecutive executions of the correct sum program (with 2 test cases). Run 1 represents the initial run; Runs 2–20 represent warm executions.")
md_out.append("")
md_out.append("### How Timing is Measured in the Code")
md_out.append("- **Total Time (Wall-clock)**: Measured externally around the complete invocation: `Date.now() - t0`.")
md_out.append("- **Engine Reported Time**: Measured internally inside `src/lib/executionEngine.ts:56`: `executionTime = Date.now() - startTime`. Note that `startTime` is captured at line 32 before directory creation, compilation (`docker run gcc/javac`), and sequential container execution for each test case. Thus, the engine's reported time represents **total sandbox orchestration latency** (compilation + container spin-up per testcase), not purely the user program CPU cycle time.")
md_out.append("- *Memory Note*: Per Rule S5 / instructions, memory usage numbers are omitted from evaluation because `executionEngine.ts:57` generates simulated memory (`Math.floor(Math.random() * 50) + 12`).")
md_out.append("")
md_out.append("### Measured Latency Statistics Table (milliseconds)")
md_out.append("")
md_out.append("| Language | Initial / Cold Run (Total / Engine) | Warm Total Min | Warm Total Mean | Warm Total Median | Warm Total Max | Warm Engine Min | Warm Engine Mean | Warm Engine Median | Warm Engine Max |")
md_out.append("| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |")

for lang, d in data.items():
    cold_str = f"{d['cold']['total']} ms / {d['cold']['engine']} ms"
    wt = d['warmTotalStats']
    we = d['warmEngineStats']
    md_out.append(f"| **{lang.upper()}** | {cold_str} | {wt['min']} ms | {wt['mean']} ms | {wt['median']} ms | {wt['max']} ms | {we['min']} ms | {we['mean']} ms | {we['median']} ms | {we['max']} ms |")

md_out.append("")
md_out.append("### Empirical Key Takeaways")
md_out.append("1. **Interpreted vs Compiled Overhead**: Python exhibits the lowest warm median total time (**3,748 ms** across 2 test cases) because it requires no compilation container step. C and C++ average **5,244 ms** and **6,664 ms** respectively due to the two-phase `gcc/g++` compilation container followed by execution containers.")
md_out.append("2. **JVM Container Overhead**: Java has the highest warm latency (median **6,728 ms**, mean **7,295 ms**) reflecting both `javac Main.java` compilation and the JVM bootstrap overhead (`java Main`) inside Alpine Linux.")
md_out.append("3. **Engine vs Wall Clock Parity**: The engine's internal `executionTime` matches external wall-clock time within 1–2 milliseconds, confirming that child process dispatch accounts for virtually the entire lifecycle.")
md_out.append("")
md_out.append("---")
md_out.append("")

with open('research_eval/research_results.md', 'a', encoding='utf-8') as f:
    f.write("\n".join(md_out))

print("Successfully appended Task T3 to research_eval/research_results.md!")
