import { useState } from "react";
import { motion } from "framer-motion";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import MainPanel from "../components/layout/MainPanel.jsx";
import ContributorAvatar from "../components/shared/ContributorAvatar.jsx";
import BobBadge from "../components/shared/BobBadge.jsx";
import contributors from "../data/contributors.json";
import modules from "../data/modules.json";
import { queryContributor } from "../services/watsonx.js";

const suggestions = {
  tony: [
    "How would you handle a new IP rotation strategy?",
    "What do you look for in a code review?",
    "How do you investigate a bounce rate spike?",
  ],
  peter: [
    "What areas are you still learning?",
    "How do you approach writing tests?",
    "What feedback have you received most often?",
  ],
};

const responses = {
  tony: "Start at core/ip_pool_manager/pool_manager.py:47-65 and do not touch rotation until you can explain why candidates sort by (-reputation_score, daily_sent) on line 60. Then read threshold_monitor.py:49-78. The change needs named constants, a minimum sample guard, cooldown duration, and logging with the actual rate and IP. If the strategy can rotate an IP twice inside an hour, it is not production-ready.",
  peter: "I would start by writing focused tests around the behavior I understand, then ask Tony to review the edge cases. For rate limiting I usually cover the happy path, quota exhausted, and reset behavior. I am still learning where the production incidents live in the code comments, so I try to compare my code against Tony's modules before opening a PR.",
};

const TONY_PROFILE = "## TONY — Founder & Core Infrastructure Engineer\n\n### Coding Philosophy and Engineering Values\n\n**Systems Thinking Over Quick Fixes**\nTony is a systems engineer who thinks in terms of failure modes, edge cases, and production consequences. His commit messages reveal a mind that learns from production incidents: \"was using cumulative rate not rolling window — caused premature IP rotation\" (2016), \"wasnt accounting for timezone differences in rollover — caused over-sending for EU clients\" (2020). He doesn't just fix bugs; he documents *why* the bug existed and what the production impact was.\n\n**Defensive Programming with Explicit Constraints**\nEvery module Tony writes includes hard limits to prevent resource exhaustion:\n- `_max_idle_per_ip * len(pool_ips)` cap on connection cache (smtp_server.py:91)\n- `max_in_memory` threshold with disk spill (queue_manager.py:59)\n- `MIN_SAMPLES = 100` before bounce rate calculations (threshold_monitor.py:15)\n\nHe doesn't trust unbounded growth. Comments like \"idle connections were leaking FDs under burst — cap per IP\" (smtp_server.py:49) show he's been burned by resource leaks.\n\n**Performance Through Architecture, Not Optimization**\nTony's 2018 queue_manager change is telling: \"was doing synchronous DNS lookups per message — switched to batch prefetch\" (line 63-66). He doesn't micro-optimize; he restructures data flow. The DNS prefetch cache (line 39) prevents the same lookup from blocking multiple messages.\n\n### Modules He Owns and Protects\n\n**Core SMTP Engine (2010-2011)**\nThis is Tony's baby. The initial commit in 2010 established the architecture that still exists. He's protective of:\n- Connection pooling semantics (smtp_server.py:73-93)\n- MIME chunking at RFC 5321 limits (smtp_server.py:120-128)\n- The separation between SmtpServer (transport) and QueueManager (scheduling)\n\n**IP Pool Management (2014-2017)**\nTony built the reputation-weighted assignment system. Key insight at line 60 of pool_manager.py: \"bad IPs deprioritized not removed immediately\" — he understands that IP reputation is gradual, not binary.\n\n**Bounce Handling (2012-2016)**\nThe 2016 fix to threshold_monitor.py reveals his thinking: rolling windows, not cumulative rates. He knows that high-volume days will naturally have more bounces, so the *rate* over a sliding window is what matters.\n\n**Deliverability Stack (2018-2020)**\nDKIM fallback logic (dkim_signer.py:67-74) shows Tony's paranoia about silent failures. \"prevents silent drops at strict receivers (Yahoo 2019)\" — he's tracking which ISPs will reject vs. drop unsigned mail.\n\n### Code Quality Standards\n\n**Comments Explain Production Context, Not Code**\nTony's comments reference real incidents:\n- \"was local time, broke AU sends\" (pool_manager.py:91)\n- \"tripped line limits on some MTAs\" (smtp_server.py:109)\n- \"killed throughput 2018\" (queue_manager.py:63)\n\nHe assumes the reader can understand the code; comments explain *why* this particular approach was chosen.\n\n**Explicit Over Implicit**\n- Constants at module top with clear names: `MAX_LINE_LENGTH = 998  # RFC 5321 limit`\n- Enum classes for status codes (SmtpResponseCode, IpStatus, BounceCategory)\n- Dataclasses with type hints, not dicts\n\n**Error Handling Preserves Context**\nEvery exception includes the message_id or client_id for log correlation:\n```python\nlogger.warning(\"SMTP timeout msg=%s ip=%s\", message.message_id, bind_ip)\n```\n\n### Patterns and Conventions\n\n**Naming**\n- Private methods: `_get_connection`, `_smtp_dialog`, `_chunk_mime`\n- State variables: `_connection_cache`, `_heap`, `_states`\n- Constants: `SCREAMING_SNAKE_CASE` with units in name (`WINDOW_SEC`, `BASE_DELAY_SEC`)\n\n**Error Handling**\n- Custom exception classes: `SmtpTemporaryError`, `SmtpPermanentError`, `JWTError`\n- Tuple returns for operations that can fail: `(bool, Optional[str])` pattern\n- Logging at appropriate levels: `logger.warning` for expected failures, `logger.exception` for unexpected\n\n**Performance Patterns**\n- Threading locks around shared state: `with self._lock:`\n- Lazy initialization: `_shared_key` loaded once, cached\n- Batch operations: `dequeue_batch(limit=100)` not one-at-a-time\n\n### Red Flags — Instant Rejection in Code Review\n\n1. **Unbounded Collections**: Any list/dict that grows without a cap would be rejected. Tony always includes `maxlen` or manual pruning.\n\n2. **Synchronous I/O in Hot Path**: The 2018 DNS prefetch change shows he won't tolerate blocking operations in the send loop.\n\n3. **Silent Failures**: The DKIM fallback (dkim_signer.py:67) exists because Tony won't accept code that fails silently. Log it, fall back, but never drop mail without trace.\n\n4. **Timezone-Naive Datetime**: After the 2020 EU quota bug, any code using `datetime.now()` without timezone would be rejected. See daily_quota.py:33-38 for the correct pattern.\n\n5. **Magic Numbers**: Every threshold must be a named constant with units. `3600` is wrong; `WINDOW_SEC = 3600` is correct.\n\n6. **Missing Production Context**: Comments like \"// fix bug\" would be rejected. Tony wants \"fix: bounce threshold was using cumulative rate not rolling window — caused premature IP rotation\".\n\n### Architectural Decisions That Are Clearly His\n\n**Separation of Concerns (2012 Refactor)**\nThe split between smtp_server.py, queue_manager.py, and retry_handler.py is Tony's design. Each has a single responsibility:\n- SmtpServer: transport layer, connection management\n- QueueManager: priority scheduling, disk durability\n- RetryHandler: backoff policy, attempt tracking\n\n**Reputation as Continuous, Not Binary**\npool_manager.py:60 sorts by `(-reputation_score, daily_sent)`. Tony doesn't blacklist IPs; he deprioritizes them. This allows gradual recovery.\n\n**Fallback Chains**\n- DKIM: client key → shared key → demo stub\n- Webhook: retry with exponential backoff → dead letter queue\n- DNS: prefetch cache → live lookup → fail gracefully\n\n**Rolling Windows Over Cumulative Metrics**\nthreshold_monitor.py uses `deque` with time-based pruning. Tony learned (2016) that cumulative bounce counts create false positives on high-volume days.\n\n### How He Documents Reasoning\n\n**Commit Messages Are Production Postmortems**\n- \"fix: rate limiter edge case where burst allowance wasnt resetting correctly on midnight rollover\" (2021)\n- \"perf: load balancer health checks were synchronous — caused cascading delays under high load\" (2022)\n\nEach message has:\n1. Category (fix/perf/refactor/add)\n2. What was wrong\n3. What the production impact was\n\n**Inline Comments Reference Specific Incidents**\n- \"Conservative ramp — marketing pushed for faster; caused Comcast blocks 2016\" (warmup_schedule.py:12)\n- \"VERP parsing stripped in 2013 — we use custom X-EMS-Id header now\" (bounce_classifier.py:45)\n\n**Module Docstrings Explain Evolution**\n```python\n\"\"\"\nSMTP outbound engine — primary relay path for client campaigns.\nTony, 2010: monolithic send loop; split queue/retry in 2012 refactor.\n\"\"\"\n```\n\n### What His Commits Reveal About His Thinking\n\n**He Learns From Production**\nEvery major commit references a real incident:\n- 2016: Cumulative bounce rate caused false positives\n- 2018: Synchronous DNS killed throughput\n- 2019: Yahoo rejecting unsigned mail\n- 2020: EU timezone rollover bug\n- 2021: Webhook retry on empty 200 responses\n\n**He Refactors When Coupling Becomes Painful**\n- 2014: \"extracted warmup schedule into its own class, was too tightly coupled to pool assignment\"\n- 2019: \"pulled JWT validation into separate module after security audit\"\n\n**He Optimizes Based on Measurement**\n- 2018: DNS prefetch after measuring throughput impact\n- 2022: Load balancer health checks made async after observing cascading delays\n\n**He Values Durability Over Speed**\nqueue_manager.py has both snapshot and spill files. The 5-second flush interval (line 17) shows he's willing to trade some latency for crash recovery.\n\n---";

const PETER_PROFILE = "## PETER — Junior Engineer, Client Services\n\n### Current Skill Level\n\n**Competent Junior with Good Instincts**\nPeter joined in 2024 and owns the client-facing modules. His code is functional and shows understanding of basic patterns:\n- Proper use of dataclasses (CampaignStats, EngagementEvent)\n- Appropriate data structures (defaultdict for bounce_by_category)\n- Type hints on function signatures\n\n**Still Learning Production Thinking**\nPeter's commits show he's reactive, not proactive:\n- \"fix: engagement tracker missing null check on click events\" (2024-05-10)\n- \"docs: added docstrings to account_service methods\" (2024-06-18)\n\nThese are fixes after bugs were found, not defensive programming from the start.\n\n### Knowledge Gaps\n\n**Doesn't Think About Resource Limits**\nPeter's modules lack the defensive constraints Tony always includes:\n- `_events: List[EngagementEvent]` (engagement_tracker.py:30) grows unbounded\n- `_campaigns: Dict[str, CampaignStats]` (delivery_report.py:34) never expires old campaigns\n- No `maxlen` on any collection\n\n**Shallow Understanding of Concurrency**\naccount_service.py has no locking around `_accounts` or `_api_key_index`. In a real multi-threaded environment, this would cause race conditions. Tony's modules always have `self._lock = threading.Lock()`.\n\n**Doesn't Consider Edge Cases**\nThe null check Peter added in 2024 (engagement_tracker.py:54-60) should have been there from day one. Tony would have written:\n```python\nif not all([recipient_hash, campaign_id, url]):\n    return\n```\n\n**Limited Production Context**\nPeter's comments are generic:\n- \"Privacy: stores hashed recipient only\" (engagement_tracker.py:26)\n- \"In-memory account registry for demo\" (account_service.py:39)\n\nTony's comments reference specific incidents and years.\n\n### Code Style Differences from Tony\n\n**More Verbose, Less Dense**\nPeter writes longer functions with more intermediate variables:\n```python\ndef summary(self, campaign_id: str) -> Dict:\n    opens = len(self._unique_opens.get(campaign_id, set()))\n    clicks = len(self._unique_clicks.get(campaign_id, set()))\n    total_events = sum(1 for e in self._events if e.campaign_id == campaign_id)\n```\n\nTony would inline the simple ones and only extract complex logic.\n\n**Docstrings Are Descriptive, Not Explanatory**\nPeter: \"Fetch account by client ID, or None if not found.\"\nTony: \"Tracks per-message retry state. Does not persist — QueueManager requeue carries attempt count in payload.\"\n\nTony explains the *why* and the interaction with other components.\n\n**Less Defensive**\nPeter's `authenticate()` method (account_service.py:80-92) returns None for invalid keys. Tony would log the attempt:\n```python\nif not client_id:\n    logger.warning(\"invalid api key attempt hash=%s\", key_hash[:8])\n    return None\n```\n\n### What Tony Would Flag in Code Review\n\n**1. Unbounded Growth in engagement_tracker.py**\n```python\nself._events: List[EngagementEvent] = []  # LINE 30\n```\nTony would require: \"Add maxlen or periodic pruning. This will OOM on high-volume campaigns.\"\n\n**2. Missing Locking in account_service.py**\n```python\nself._accounts: Dict[str, Account] = {}  # LINE 44\n```\nTony: \"Race condition on concurrent create_account calls. Add threading.Lock().\"\n\n**3. Weak Error Handling in delivery_report.py**\n```python\ndelivery_rate = stats.delivered / stats.sent if stats.sent else 0.0  # LINE 63\n```\nTony: \"What if stats.sent is negative due to a bug? Use max(1, stats.sent) or validate earlier.\"\n\n**4. No Resource Cleanup**\nNone of Peter's classes have `shutdown()` or `close()` methods. Tony's modules always clean up (smtp_server.py:148-157).\n\n**5. Generic Variable Names**\n```python\ndef list_campaigns(self, client_id: str) -> List[Dict[str, Any]]:\n    ids = self._client_index.get(client_id, [])  # LINE 79\n```\nTony: \"Call it campaign_ids, not ids. Be specific.\"\n\n**6. Inconsistent Null Handling**\nengagement_tracker.py checks for None in track_click but not in track_open. Tony would require consistent validation across all public methods.\n\n**7. Missing Production Metrics**\nPeter's modules don't expose stats() methods. Tony's always do (retry_handler.py:122-129, webhook_dispatcher.py:142-146).\n\n### Where Peter Shows Genuine Promise\n\n**1. Good Data Modeling**\nThe bounce_by_category breakdown (delivery_report.py:23) using defaultdict(int) is clean. Peter understands when to use specialized collections.\n\n**2. Timezone Awareness**\nPeter correctly uses ZoneInfo in daily_quota.py after Tony's 2020 fix. He's learning from the codebase patterns.\n\n**3. Incremental Improvement**\nThe 2024 commits show Peter is responding to feedback and adding missing features (null checks, docstrings, custom tiers). He's coachable.\n\n**4. Clean Separation**\ntier_manager.py properly separates base tiers from per-client overrides. The merge logic (line 61-64) is correct.\n\n**5. Appropriate Abstractions**\nThe EngagementEvent dataclass (engagement_tracker.py:14-21) is well-designed. Peter knows when to use dataclasses vs. dicts.\n\n### Parts of Codebase He Understands vs. Surface-Level\n\n**Deep Understanding:**\n- client/account_manager/: Peter owns this and understands the account lifecycle\n- client/reporting/: He added the bounce breakdown feature and knows the data flow\n- client/sending_limits/: He correctly implemented timezone-aware quota tracking\n\n**Surface-Level:**\n- core/smtp_engine/: Peter probably doesn't understand the connection pooling or retry backoff math\n- core/ip_pool_manager/: The reputation weighting and warmup schedule logic would be opaque to him\n- infrastructure/dns_manager/: DMARC subdomain policies and alignment rules are complex\n- api/rest_api/auth_middleware.py: JWT signature validation is likely beyond his current level\n\n**Completely Unknown:**\n- The 2012-2018 architectural evolution (why queue was split from SMTP, why DNS was moved to prefetch)\n- Production incidents that drove design decisions\n- The relationship between bounce thresholds and IP rotation\n- Why certain constants have their specific values (WINDOW_SEC=3600, MIN_SAMPLES=100)\n\n### Growth Path\n\nPeter needs to:\n1. **Think about resource limits** — every collection needs a cap or expiration\n2. **Add concurrency primitives** — learn when threading.Lock() is required\n3. **Write defensive code** — validate inputs, handle edge cases proactively\n4. **Document production context** — explain *why*, not just *what*\n5. **Study Tony's modules** — understand the patterns for error handling, logging, and metrics\n6. **Learn from incidents** — when bugs are found, understand the root cause and prevent the class of bug\n\nWith mentorship, Peter could become a strong mid-level engineer. He has good instincts and writes clean code, but lacks the production battle scars that inform Tony's defensive programming style.";

const contributorProfiles = {
  tony: TONY_PROFILE,
  peter: PETER_PROFILE,
};

export default function ContributorProfiles() {
  const [selected, setSelected] = useState(contributors[0]);
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState(responses.tony);
  const [loading, setLoading] = useState(false);

  const submit = async (value = query) => {
    const question = value.trim();
    if (!question) return;
    const contributor = selected;
    setQuery(question);
    setLoading(true);
    setAnswer("");
    try {
      const generatedAnswer = await queryContributor(
        contributor.name,
        contributorProfiles[contributor.id],
        question
      );
      setAnswer(generatedAnswer);
    } catch {
      setAnswer(responses[contributor.id]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainPanel title="Contributor Intelligence" subtitle="Select a contributor to query their embedded knowledge">
      <div className="grid grid-cols-2 gap-5">
        {contributors.map((contributor) => (
          <motion.button
            key={contributor.id}
            onClick={() => {
              setSelected(contributor);
              setAnswer(responses[contributor.id]);
            }}
            whileHover={{ y: -2 }}
            className="summit-card p-5 text-left"
            style={{ borderColor: selected.id === contributor.id ? contributor.primaryColor : "var(--border-subtle)" }}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <ContributorAvatar contributor={contributor} size={58} />
                <div>
                  <h2 className="font-heading text-xl font-bold">{contributor.name}</h2>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{contributor.role}</p>
                </div>
              </div>
              <div className="h-24 w-24">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={[{ value: contributor.reputationScore }, { value: 100 - contributor.reputationScore }]} innerRadius={31} outerRadius={39} dataKey="value" startAngle={90} endAngle={-270}>
                      <Cell fill={contributor.primaryColor} />
                      <Cell fill="var(--border-subtle)" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="-mt-[62px] text-center font-heading text-lg font-bold">{contributor.reputationScore}</div>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3 text-xs">
              <Metric label="Years" value={contributor.years} />
              <Metric label="Commits" value={contributor.commits} />
              <Metric label="Language" value={contributor.primaryLanguage} />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {contributor.expertiseTags.map((tag) => <Tag key={tag}>{tag}</Tag>)}
            </div>
          </motion.button>
        ))}
      </div>

      <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="summit-card mt-6 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <ContributorAvatar contributor={selected} />
            <div>
              <h2 className="font-heading text-2xl font-bold">{selected.name}'s Embedded Profile</h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">Owned modules, working standards, and query interface</p>
            </div>
          </div>
          <BobBadge>Profile Indexed</BobBadge>
        </div>

        <div className="mt-6 grid grid-cols-[0.9fr_1.1fr] gap-5">
          <div>
            <h3 className="label mb-3 text-[10px] text-[var(--text-muted)]">Module Ownership</h3>
            <div className="space-y-2">
              {modules.filter((m) => m.owner === selected.name).map((m) => (
                <div key={m.name} className="flex items-center justify-between rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2 text-xs">
                  <span>{m.name}</span>
                  <span className="text-[var(--text-muted)]">{m.health}/100</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="label mb-3 text-[10px] text-[var(--text-muted)]">Suggested Questions</h3>
            <div className="mb-3 flex flex-wrap gap-2">
              {suggestions[selected.id].map((item) => (
                <button key={item} onClick={() => submit(item)} className="rounded border border-[var(--border-active)] px-3 py-2 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                  {item}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Ask anything about how ${selected.name} would approach this...`} className="min-w-0 flex-1 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-3 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--border-active)]" />
              <button onClick={() => submit()} className="rounded-[8px] bg-[var(--accent-blue)] px-4 text-xs font-bold text-[var(--text-primary)]">Submit</button>
            </div>
            <div className="mt-4 min-h-28 rounded-[8px] border border-[var(--border-subtle)] bg-[rgba(8,13,26,0.7)] p-4 text-[12px] leading-6 text-[var(--text-secondary)]">
              {loading ? <div className="animate-pulse text-[var(--text-muted)]">Querying embedded knowledge...</div> : answer}
            </div>
          </div>
        </div>
      </motion.section>
    </MainPanel>
  );
}

function Metric({ label, value }) {
  return (
    <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3">
      <div className="label text-[9px] text-[var(--text-muted)]">{label}</div>
      <div className="mt-1 text-[var(--text-primary)]">{value}</div>
    </div>
  );
}

function Tag({ children }) {
  return <span className="rounded border border-[var(--border-active)] px-2 py-1 text-[10px] text-[var(--text-secondary)]">{children}</span>;
}
