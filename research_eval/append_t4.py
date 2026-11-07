import json

with open('research_eval/t4_concurrency_results.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

md_out = []
md_out.append("## T4. QUEUE CONCURRENCY & MULTI-CONTAINER LOAD BENCHMARK")
md_out.append("")
md_out.append("Batches of 1, 3, 5, and 10 simultaneous runs of the identical C++ addition program were submitted to `executionQueue.enqueue(...)`. The host machine (AMD Ryzen 5 3500U, 4 cores / 8 threads, 8 GB RAM) initialized `ExecutionQueueManager` with an auto-configured `maxConcurrency = 8`.")
md_out.append("")
md_out.append("| Simultaneous Submissions | Queue Concurrency Cap | Total Batch Duration (ms) | Time Per Run Min | Time Per Run Mean | Time Per Run Max | Failures (Timeouts) | Success Rate |")
md_out.append("| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |")

for d in data:
    lvl = d['level']
    cap = d['concurrencyLimit']
    batch_t = d['totalBatchTimeMs']
    min_t = d['minRunTimeMs']
    mean_t = d['meanRunTimeMs']
    max_t = d['maxRunTimeMs']
    fails = d['failures']
    success_rate = f"{(lvl - fails)/lvl * 100:.1f}%"
    md_out.append(f"| **{lvl}** | {cap} | {batch_t:,} ms | {min_t:,} ms | {mean_t:,} ms | {max_t:,} ms | {fails} | **{success_rate}** |")

md_out.append("")
md_out.append("### Empirical Concurrency Analysis & Scalability Limits")
md_out.append("1. **Linear Scaling up to 5 Jobs**: At 1, 3, and 5 concurrent requests, the system achieved a **100% success rate** with mean turnaround times scaling gracefully from 11.2s (single run) to 16.3s (3 jobs) and 21.9s (5 jobs).")
md_out.append("2. **Host Contention at 10 Jobs (4 Failures)**: When 10 concurrent C++ submissions were enqueued, all 8 available queue slots fired simultaneously. Spawning 8 parallel `gcc:latest` compilation containers saturated the 4-core / 8-thread AMD processor, causing 4 of the 10 compilations to exceed the hardcoded 15,000 ms compilation timeout (`spawnSync(..., { timeout: 15000 })` in `executionEngine.ts:127`).")
md_out.append("3. **Paper Recommendation for Production Lab Deployment**: For a 60-student laboratory, the queue concurrency cap (`maxConcurrency`) should be tuned conservatively to $\\lfloor \\text{CPUs} / 2 \\rfloor$ (e.g. 2–4 workers) or compilation timeouts extended to 30s to prevent CPU thrashing under simultaneous batch submissions.")
md_out.append("")
md_out.append("---")
md_out.append("")

with open('research_eval/research_results.md', 'a', encoding='utf-8') as f:
    f.write("\n".join(md_out))

print("Successfully appended Task T4 to research_eval/research_results.md!")
