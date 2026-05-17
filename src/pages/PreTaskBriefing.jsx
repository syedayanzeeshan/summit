import { useState } from "react";
import { motion } from "framer-motion";
import MainPanel from "../components/layout/MainPanel.jsx";
import contributors from "../data/contributors.json";

const tasks = [
  "Add a new IP rotation strategy",
  "Modify the bounce threshold logic",
  "Add per-client rate limit overrides",
];

const briefings = {
  "Add a new IP rotation strategy": {
    context: "PoolManager.assign_ip() filters ACTIVE/WARMING IPs, respects daily caps, then sorts by (-reputation_score, daily_sent). Rotation is not just selection; it feeds deliverability, quota pressure, and queue depth.",
    standards: "Use named constants for cooldown, minimum reputation, and maximum rotations per day. Log the actual IP, rate, score, and reason. Preserve reputation-weighted round-robin as fallback.",
    watch: "Do not create rotation storms. If all IPs are in COOLDOWN, returning None can halt sends. WARMING IPs must keep daily_cap // 10 behavior.",
    history: "The AU counter incident and 2016 threshold false positives both came from time-window assumptions that looked harmless in local testing."
  },
  "Modify the bounce threshold logic": {
    context: "ThresholdMonitor is a rolling-window decision engine. DEFAULT_BOUNCE_THRESHOLD is 8%, WINDOW_SEC is 3600, and MIN_SAMPLES is 100 because low-volume samples are noise.",
    standards: "Keep check_threshold() backward compatible. Any per-client or per-provider threshold needs validation, export_metrics visibility, and lock-protected mutation.",
    watch: "Greylisting should not be solved by raising the threshold. Classify it before it reaches the rotation decision.",
    history: "The 2016 fix moved from cumulative rate to rolling window after high-volume days caused premature IP rotation."
  },
  "Add per-client rate limit overrides": {
    context: "RateLimiter is in the hot path for every send. Existing acquire() returns (allowed, retry_after_sec), and unconfigured clients pass through to the quota layer.",
    standards: "Keep the existing constructor, dataclass BucketState, thread lock, UTC rollover, and retry-after contract. Add overrides as a guarded extension.",
    watch: "Changing a bucket should preserve tokens up to new capacity. Do not reset clients to full capacity on every override update.",
    history: "The 2021 midnight rollover bug blocked daily campaigns because burst allowance did not reset correctly."
  },
};

export default function PreTaskBriefing() {
  const [contributor, setContributor] = useState("Tony");
  const [task, setTask] = useState(tasks[0]);
  const [briefing, setBriefing] = useState(briefings[tasks[0]]);

  return (
    <MainPanel title="Pre-Task Briefing" subtitle="Describe what you're about to build. Get Tony's context before you start.">
      <div className="summit-card p-5">
        <div className="mb-4 flex gap-3">
          {contributors.map((c) => (
            <button key={c.id} onClick={() => setContributor(c.name)} className="rounded-[8px] border px-4 py-2 text-xs" style={{ borderColor: contributor === c.name ? c.primaryColor : "var(--border-subtle)", color: contributor === c.name ? "var(--text-primary)" : "var(--text-secondary)" }}>{c.name}</button>
          ))}
        </div>
        <div className="mb-4 flex flex-wrap gap-2">
          {tasks.map((item) => <button key={item} onClick={() => { setTask(item); setBriefing(briefings[item]); }} className="rounded border border-[var(--border-active)] px-3 py-2 text-[11px] text-[var(--text-secondary)]">{item}</button>)}
        </div>
        <textarea value={task} onChange={(e) => setTask(e.target.value)} placeholder="Describe the task or change you're about to make..." className="h-32 w-full resize-none rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4 text-sm outline-none focus:border-[var(--border-active)]" />
        <button onClick={() => setBriefing(briefings[task] || briefings[tasks[0]])} className="mt-4 rounded-[8px] bg-[var(--accent-blue)] px-5 py-3 text-xs font-bold">Get Briefing</button>
      </div>

      <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="summit-card mt-5 p-6">
        <div className="mb-5 label text-[10px] text-[var(--text-muted)]">{contributor} briefing / {task}</div>
        <div className="grid grid-cols-2 gap-4">
          {Object.entries(briefing).map(([key, value]) => (
            <div key={key} className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4">
              <h2 className="label mb-3 text-[10px] text-[var(--accent-blue)]">{key.replace("watch", "watch out for")}</h2>
              <p className="text-[12px] leading-6 text-[var(--text-secondary)]">{value}</p>
            </div>
          ))}
        </div>
      </motion.section>
    </MainPanel>
  );
}
