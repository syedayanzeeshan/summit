import { useState } from "react";
import { motion } from "framer-motion";
import MainPanel from "../components/layout/MainPanel.jsx";
import SeverityBadge from "../components/shared/SeverityBadge.jsx";

const exampleDiff = `class RateLimiter:
    def __init__(self, default_rate: float, burst: int):
        self.default_rate = default_rate
        self.burst = burst
        self.clients = {}
        self.overrides = {}

    def set_override(self, client_id: str, rate: float, burst: int):
        self.overrides[client_id] = {"rate": rate, "burst": burst}

    def is_allowed(self, client_id: str) -> bool:
        if client_id not in self.clients:
            rate = self.overrides.get(client_id, {}).get("rate", self.default_rate)
            burst = self.overrides.get(client_id, {}).get("burst", self.burst)
            self.clients[client_id] = {"tokens": burst, "last": time.time(), "rate": rate, "burst": burst}
        client = self.clients[client_id]
        now = time.time()
        elapsed = now - client["last"]
        client["tokens"] = min(client["burst"], client["tokens"] + elapsed * client["rate"])
        client["last"] = now
        if client["tokens"] >= 1:
            client["tokens"] -= 1
            return True
        return False`;

const comments = [
  { severity: "BLOCKING", line: "Lines 14-25", text: "You're mutating self.clients without any locking. Every hot-path module here uses threading.Lock() or RLock. This is not optional in rate_limiter.py." },
  { severity: "BLOCKING", line: "Line 1", text: "The new constructor breaks the existing API contract. Current callers pass burst_multiplier, not default_rate and burst." },
  { severity: "BLOCKING", line: "Lines 12-14", text: "The double get() chain is fragile and the time unit is undefined. Existing code uses hourly_limit / 3600.0 for rate_per_sec." },
  { severity: "MAJOR", line: "Entire class", text: "You removed _maybe_rollover_burst(). That was the 2021 midnight rollover fix. Enterprise clients will notice the first morning campaign this touches." },
  { severity: "MAJOR", line: "Line 10", text: "is_allowed() returns a bool. Existing acquire() returns (allowed, retry_after_sec), and callers need retry_after to avoid hammering the queue." },
  { severity: "MINOR", line: "Lines 4-5", text: "Use dataclasses for bucket and override state. Dicts make this harder to inspect and easier to corrupt." },
];

export default function PRReview() {
  const [reviewed, setReviewed] = useState(true);

  return (
    <MainPanel title="Pre-PR Review" subtitle="Get Tony's review before your PR goes up">
      <div className="summit-card p-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <label className="label text-[10px] text-[var(--text-muted)]">Contributor</label>
            <select className="ml-3 rounded border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-xs"><option>Tony</option><option>Peter</option></select>
          </div>
          <button onClick={() => setReviewed(true)} className="rounded-[8px] bg-[var(--accent-blue)] px-5 py-3 text-xs font-bold">Review</button>
        </div>
        <div className="grid grid-cols-[44px_1fr] overflow-hidden rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-primary)]">
          <div className="select-none border-r border-[var(--border-subtle)] py-4 text-right text-[11px] leading-6 text-[var(--text-muted)]">
            {exampleDiff.split("\n").map((_, i) => <div key={i} className="pr-3">{i + 1}</div>)}
          </div>
          <textarea value={exampleDiff} readOnly placeholder="Paste your code diff here..." className="h-[460px] resize-none bg-transparent p-4 text-[12px] leading-6 text-[var(--text-secondary)] outline-none" />
        </div>
      </div>

      {reviewed && (
        <section className="mt-5 space-y-3">
          {comments.map((comment, index) => (
            <motion.div key={comment.line + index} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.08 }} className="summit-card p-4">
              <div className="mb-3 flex items-center gap-3">
                <SeverityBadge value={comment.severity} />
                <span className="text-xs text-[var(--text-muted)]">{comment.line}</span>
              </div>
              <p className="text-[12px] leading-6 text-[var(--text-secondary)]">{comment.text}</p>
            </motion.div>
          ))}
          <div className="summit-card p-5">
            <h2 className="font-heading text-xl font-bold">Overall Assessment</h2>
            <p className="mt-2 text-[12px] leading-6 text-[var(--text-secondary)]">Feature direction is valid. Implementation is not mergeable. Rewrite it to preserve RateLimiter.configure(), acquire(), BucketState, locking, logging, UTC burst rollover, and retry-after behavior.</p>
            <div className="mt-4 label text-[10px] text-[var(--accent-amber)]">Standards alignment: 58%</div>
          </div>
        </section>
      )}
    </MainPanel>
  );
}
