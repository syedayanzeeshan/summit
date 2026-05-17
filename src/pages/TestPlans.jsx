import { useState } from "react";
import MainPanel from "../components/layout/MainPanel.jsx";

const sections = {
  "Unit Tests": [
    ["test_override_takes_precedence", "Configure a tier limit then set a client override.", "Bucket uses override hourly_limit and burst multiplier."],
    ["test_override_preserves_tokens", "Consume tokens, apply a higher override, and inspect bucket state.", "Existing tokens are preserved up to the new capacity."],
    ["test_unconfigured_client_passes", "Call acquire() for an unknown client.", "Returns (True, 0.0) so quota layer remains responsible."],
  ],
  "Integration Tests": [
    ["test_retry_after_contract", "Exhaust a bucket and pass retry_after into queue requeue logic.", "Queue delay is based on returned retry_after, not a hardcoded delay."],
    ["test_midnight_rollover_with_override", "Configure an override then trigger UTC rollover.", "Tokens reset to capacity without losing override config."],
  ],
  "Edge Cases": [
    ["test_negative_override_rejected", "Try hourly_limit <= 0 and burst <= 0.", "Raises validation error before mutating state."],
    ["test_clear_override_reverts", "Clear override after configure().", "Client returns to tier-based limit without resetting to unsafe capacity."],
  ],
  "Load Testing": [
    ["test_10k_clients_no_deadlock", "Hammer acquire() and set_override() across 10k clients.", "No deadlocks, token corruption, or p99 lock wait above 5ms."],
    ["test_concurrent_override_updates", "Update the same client from multiple threads.", "Final state is valid and dictionaries remain consistent."],
  ],
};

export default function TestPlans() {
  const [generated, setGenerated] = useState(true);
  return (
    <MainPanel title="Test Plan Generator" subtitle="Generate a test plan that meets Tony's standards">
      <div className="summit-card p-5">
        <textarea defaultValue="Peter added per-client rate limit overrides to client/sending_limits/rate_limiter.py." placeholder="Describe the change..." className="h-32 w-full resize-none rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4 text-sm outline-none focus:border-[var(--border-active)]" />
        <div className="mt-4 flex items-center gap-3">
          <select className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-3 text-xs"><option>Tony</option><option>Peter</option></select>
          <button onClick={() => setGenerated(true)} className="rounded-[8px] bg-[var(--accent-blue)] px-5 py-3 text-xs font-bold">Generate Plan</button>
        </div>
      </div>
      {generated && (
        <div className="mt-5 grid grid-cols-2 gap-5">
          {Object.entries(sections).map(([title, tests]) => (
            <section key={title} className="summit-card p-5">
              <h2 className="font-heading text-xl font-bold">{title}</h2>
              <div className="mt-4 space-y-3">
                {tests.map(([name, what, outcome]) => (
                  <div key={name} className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3">
                    <div className="text-xs font-bold text-[var(--text-primary)]">{name}</div>
                    <p className="mt-2 text-[11px] leading-5 text-[var(--text-secondary)]">{what}</p>
                    <p className="mt-2 text-[11px] text-[var(--accent-green)]">{outcome}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </MainPanel>
  );
}
