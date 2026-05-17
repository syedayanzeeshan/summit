import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const bob = "/home/yantharos/Documents/uni shite/8/hackathons/ibm/bob_outputs";
const out = path.join(root, "src", "data");

const read = (name) => fs.readFileSync(path.join(bob, name), "utf8").trim();
const write = (name, data) => {
  fs.writeFileSync(path.join(out, name), `${JSON.stringify(data, null, 2)}\n`);
};

write("contributors.json", [
  {
    id: "tony",
    name: "Tony",
    role: "Founder, Core Infrastructure",
    years: 15,
    commits: 847,
    reputationScore: 94,
    primaryLanguage: "Python",
    expertiseTags: ["SMTP Engine", "IP Pool Management", "Bounce Handling", "Deliverability", "DNS/DMARC"],
    avatarInitials: "T",
    primaryColor: "#3B82F6"
  },
  {
    id: "peter",
    name: "Peter",
    role: "Junior Engineer, Client Services",
    years: 1,
    commits: 43,
    reputationScore: 61,
    primaryLanguage: "Python",
    expertiseTags: ["Client Accounts", "Reporting", "Rate Limiting"],
    avatarInitials: "P",
    primaryColor: "#10B981"
  }
]);

write("modules.json", [
  { "name": "SMTP Engine", "owner": "Tony", "health": 92, "lastTouched": "2026-05-16", "complexity": "high" },
  { "name": "IP Pool Manager", "owner": "Tony", "health": 88, "lastTouched": "2026-05-15", "complexity": "high" },
  { "name": "Bounce Handler", "owner": "Tony", "health": 95, "lastTouched": "2026-05-14", "complexity": "medium" },
  { "name": "Deliverability", "owner": "Tony", "health": 79, "lastTouched": "2026-05-17", "complexity": "high" },
  { "name": "Client Accounts", "owner": "Peter", "health": 71, "lastTouched": "2026-05-12", "complexity": "low" },
  { "name": "Rate Limiter", "owner": "Peter", "health": 68, "lastTouched": "2026-05-17", "complexity": "medium" },
  { "name": "Reporting", "owner": "Peter", "health": 74, "lastTouched": "2026-05-13", "complexity": "low" },
  { "name": "DNS Manager", "owner": "Tony", "health": 83, "lastTouched": "2026-05-11", "complexity": "high" },
  { "name": "Queue Manager", "owner": "Tony", "health": 91, "lastTouched": "2026-05-16", "complexity": "high" },
  { "name": "Webhook Dispatcher", "owner": "Tony", "health": 85, "lastTouched": "2026-05-10", "complexity": "medium" }
]);

write("clientEmails.json", [
  {
    id: "soft-bounce-spike",
    subject: "High soft bounce rates since yesterday",
    emailBody: "Hi support, since yesterday afternoon our campaign dashboard shows unusually high soft bounce rates and a sharp drop in opens. We have not changed templates, lists, sender domains, or campaign volume. Can you investigate whether something changed in the platform?",
    receivedAt: "2026-05-17T09:14:00Z",
    rootCause: "Most likely DKIM fallback is causing DMARC alignment failures. If the client key fails validation, dkim_signer.py falls back to a shared platform domain, which can convert authentication failures into 4.x.x soft bounces at strict receivers.",
    affectedModules: ["Deliverability", "DNS Manager", "Bounce Handler", "SMTP Engine", "Queue Manager"],
    generatedIssue: read("ISSUE_SOFT_BOUNCE_SPIKE.md"),
    investigationOrder: [
      "core/deliverability/dkim_signer.py",
      "infrastructure/dns_manager/dmarc_enforcer.py",
      "core/bounce_handler/bounce_classifier.py",
      "core/bounce_handler/threshold_monitor.py",
      "core/ip_pool_manager/reputation_tracker.py",
      "core/smtp_engine/queue_manager.py"
    ],
    severity: "high"
  },
  {
    id: "gmail-spam-placement",
    subject: "Emails landing in Gmail spam folder",
    emailBody: "We are seeing transactional messages land in Gmail spam folders. Outlook and Yahoo look normal, the recipient list is clean, and no template changes were made. This appears to have started around three days ago.",
    receivedAt: "2026-05-17T10:22:00Z",
    rootCause: "Most likely Gmail-specific IP reputation degradation. The reputation tracker can allow degraded IPs to continue sending if healthier IPs are at capacity, and Gmail's threshold is stricter than other providers.",
    affectedModules: ["IP Pool Manager", "Bounce Handler", "Deliverability", "Reporting"],
    generatedIssue: read("ISSUE_GMAIL_SPAM_PLACEMENT.md"),
    investigationOrder: [
      "core/ip_pool_manager/reputation_tracker.py",
      "core/ip_pool_manager/pool_manager.py",
      "core/bounce_handler/threshold_monitor.py",
      "core/deliverability/blacklist_monitor.py",
      "core/deliverability/dkim_signer.py"
    ],
    severity: "high"
  },
  {
    id: "daily-quota-premature",
    subject: "Hitting daily sending limit too early",
    emailBody: "Our account began hitting the daily sending limit much earlier than usual after the weekend. We did not increase volume and our team suspects something changed in account configuration or rollover behavior.",
    receivedAt: "2026-05-17T11:08:00Z",
    rootCause: "Most likely a timezone rollover or counter persistence issue in the client sending limits layer. Account timezone handling can make the visible quota window diverge from UTC enforcement if validation or period keys drift.",
    affectedModules: ["Client Accounts", "Rate Limiter", "Reporting"],
    generatedIssue: read("ISSUE_DAILY_QUOTA_PREMATURE.md"),
    investigationOrder: [
      "client/sending_limits/daily_quota.py",
      "client/account_manager/account_service.py",
      "client/account_manager/tier_manager.py",
      "client/sending_limits/rate_limiter.py"
    ],
    severity: "high"
  }
]);

write("onboarding.json", [
  {
    weekNumber: 1,
    title: "SMTP Engine & Queue Fundamentals",
    focusArea: "Transport, queueing, retry behavior, and disk recovery",
    whyFirst: "Everything else is decoration. If you don't understand how we actually put bytes on the wire and manage the send queue, you'll make dangerous assumptions about retry behavior, connection pooling, and why we chunk MIME the way we do.",
    filesToStudy: ["core/smtp_engine/smtp_server.py", "core/smtp_engine/queue_manager.py", "core/smtp_engine/retry_handler.py"],
    explanationQuestions: [
      "Why does the connection cache use bind_ip:mx_host instead of just mx_host?",
      "Why do enterprise clients get priority = max(1, priority - 2) instead of priority = 1?",
      "What happens when the heap exceeds max_in_memory during a burst?"
    ],
    handsOnTask: "Write a Python script that simulates queue spill behavior with max_in_memory=5, enqueues 10 messages, recovers from disk, and proves the heap plus disk interaction.",
    completed: false
  },
  {
    weekNumber: 2,
    title: "Bounce Handling & IP Pool Management",
    focusArea: "Bounce classification, rolling thresholds, reputation, and IP rotation",
    whyFirst: "Now that you know how sends work, you need to understand what happens when they fail. Bounce classification drives IP rotation. IP rotation drives deliverability.",
    filesToStudy: ["core/bounce_handler/bounce_classifier.py", "core/bounce_handler/threshold_monitor.py", "core/ip_pool_manager/pool_manager.py", "core/ip_pool_manager/warmup_schedule.py"],
    explanationQuestions: [
      "Why do we use a rolling window for bounce rate instead of cumulative rate?",
      "Why does assign_ip() sort by (-reputation_score, daily_sent)?",
      "Why must reset_daily_counters() run at UTC midnight, not local time?"
    ],
    handsOnTask: "Create a threshold monitor scenario with 5% threshold, record under-threshold and over-threshold samples, and prove it requires three consecutive breaches.",
    completed: false
  },
  {
    weekNumber: 3,
    title: "DKIM Signing & DMARC Enforcement",
    focusArea: "Authentication, fallback keys, alignment, and subdomain policy",
    whyFirst: "You understand sending and failure handling. Now you need authentication. DKIM and DMARC are why receivers trust us. Get this wrong and we're in spam folders regardless of IP reputation.",
    filesToStudy: ["core/deliverability/dkim_signer.py", "infrastructure/dns_manager/dmarc_enforcer.py", "infrastructure/dns_manager/spf_manager.py"],
    explanationQuestions: [
      "Why do we fall back to a shared DKIM key if the client key fails validation?",
      "Why does the DMARC enforcer check from_domain != org_domain before applying subdomain policy?",
      "In relaxed DKIM alignment, why check whether either domain ends with the other?"
    ],
    handsOnTask: "Write a test that demonstrates the 2018 DMARC subdomain policy bug using p=reject and sp=none, then explain why the fix matters for security.",
    completed: false
  },
  {
    weekNumber: 4,
    title: "Client Accounts & Sending Limits",
    focusArea: "Account lifecycle, API keys, tiers, quotas, rate limits, and timezones",
    whyFirst: "You understand the delivery stack. Now you need the business layer. Client tiers, quotas, and rate limits determine who can send what.",
    filesToStudy: ["client/account_manager/account_service.py", "client/sending_limits/daily_quota.py", "client/sending_limits/rate_limiter.py", "client/account_manager/tier_manager.py"],
    explanationQuestions: [
      "Why is account timezone stored per-account instead of using system timezone?",
      "Why does the API key format always start with ems_?",
      "What happens when a client hits daily quota at 11:59 PM in their local timezone?"
    ],
    handsOnTask: "Create two clients in UTC and Europe/Paris, simulate sends across midnight, and show how timezone-aware quota tracking avoids the 2020 bug.",
    completed: false
  },
  {
    weekNumber: 5,
    title: "REST API & Webhooks",
    focusArea: "External contracts, auth middleware, routing, webhook signatures, and retry policy",
    whyFirst: "You understand the core platform and client layer. Now you learn how external systems interact with us. The API is the contract.",
    filesToStudy: ["api/rest_api/auth_middleware.py", "api/rest_api/routes.py", "api/webhooks/webhook_dispatcher.py", "api/webhooks/event_processor.py"],
    explanationQuestions: [
      "Why does the router check context.get('authenticated') instead of context['authenticated']?",
      "What was the webhook dispatcher bug in 2021?",
      "Why is the API version prefix /v1 frozen since 2017?"
    ],
    handsOnTask: "Implement a webhook delivery test with a 200 empty-body response and a 500 response, then explain the retry behavior.",
    completed: false
  },
  {
    weekNumber: 6,
    title: "Infrastructure & Monitoring",
    focusArea: "Health checks, alerting, load balancing, provisioning, and incident review",
    whyFirst: "You understand the entire application stack. Now you learn how we keep it running. This is operational knowledge.",
    filesToStudy: ["infrastructure/server_config/load_balancer.py", "infrastructure/monitoring/health_checker.py", "infrastructure/monitoring/alert_manager.py", "infrastructure/server_config/server_provisioner.py", "ISSUE_*.md"],
    explanationQuestions: [
      "What was the load balancer bug in 2022?",
      "Why do we have both degraded and down states in the health checker?",
      "Walk through the investigation checklist for a soft bounce spike."
    ],
    handsOnTask: "Pick one production incident, write a post-mortem with timeline, root cause, monitoring gaps, prevention, and alerting changes.",
    completed: false
  }
]);

write("torchChallenges.json", [
  {
    id: "midnight-rollover",
    title: "The Midnight Rollover",
    scenario: "An Australian enterprise client in Australia/Sydney reports daily quota is not resetting properly. The pool cron runs at midnight and IP pool counters reset, but the client's quota does not.",
    question: "What's the actual bug, and why does the AGENTS.md comment about broken AU sends exist if we're already using UTC midnight?",
    difficulty: 3,
    correctAnswerSummary: "There are two daily counter systems. IP pool counters must use UTC midnight, while client quota logic was incorrectly using account timezone for enforcement instead of display.",
    tonyAnswer: "The bug is in client/sending_limits/daily_quota.py, not PoolManager. IP pool counters reset at UTC midnight correctly, but client quota counters used account_service.py line 33 for reset logic. Account timezone is for display and reporting, not enforcement. Both systems must reset on UTC boundaries or shared infrastructure becomes impossible to reason about.",
    wrongAnswerExample: "The cron job is running in the wrong timezone or the client account timezone is set incorrectly.",
    unlocked: true,
    completed: false
  },
  {
    id: "dkim-fallback-trap",
    title: "The DKIM Fallback Trap",
    scenario: "Yahoo rejects mail with DKIM verification failed. Logs show DKIM client key failed, using shared. The client key and shared key both appear valid.",
    question: "Why is fallback to the shared key making things worse, and what one-line validation check causes this?",
    difficulty: 4,
    correctAnswerSummary: "The key validation only checks for PRIVATE KEY bytes. Fallback signs with a platform domain, creating DKIM misalignment that can be worse than no signature.",
    tonyAnswer: "The validation at dkim_signer.py line 87-88 only checks if b'PRIVATE KEY' is present. When it falls back, the shared key signs as mail.{client_id}.ems-platform.com, not the client's From domain. Yahoo sees a misaligned DKIM signature and rejects. Without fallback, mail might pass on SPF; misaligned DKIM is the failure.",
    wrongAnswerExample: "The shared key is expired or Yahoo needs new DNS records.",
    unlocked: false,
    completed: false
  },
  {
    id: "queue-priority-paradox",
    title: "The Queue Priority Paradox",
    scenario: "A platinum client's urgent campaign is stuck behind standard bulk send. Queue depth is 75,000, max_in_memory is 50,000, and the platinum messages are in spill files.",
    question: "Why are platinum messages in spill files, and what ordering assumption breaks during recovery?",
    difficulty: 4,
    correctAnswerSummary: "Spill pops the highest priority heap item before pushing the new item. Recovery reads spill files by timestamp, losing the priority ordering assumption.",
    tonyAnswer: "When the heap is full, enqueue calls _spill_one before pushing the new item. _spill_one pops from the heap, which means it spills the best item. Platinum messages can be the first items spilled. Recovery reads spill files by filename timestamp, then pushes into the heap with default priority when sort_key is missing, so the original urgency can be distorted.",
    wrongAnswerExample: "The priority boost is not being applied.",
    unlocked: false,
    completed: false
  },
  {
    id: "connection-cache-leak",
    title: "The Connection Cache Leak",
    scenario: "Production hits file descriptor limits. There are 847 cached connections despite 47 IPs and _max_idle_per_ip of 4.",
    question: "What design assumption is violated, and why does the cap fail?",
    difficulty: 5,
    correctAnswerSummary: "The cache key includes MX host. Large providers have many MX hosts, so a total cache cap based on IP count does not control per-IP cardinality.",
    tonyAnswer: "The key is bind_ip:mx_host. The cap assumes a small number of MX hosts per IP, but Gmail can present dozens. With 47 IPs and dozens of MX hosts, the possible key space explodes. The cap checks total cache size, not per-IP entries, so it is cheap but wrong. The fix is per-IP counters maintained in O(1).",
    wrongAnswerExample: "Increase _max_idle_per_ip or close connections more aggressively.",
    unlocked: false,
    completed: false
  },
  {
    id: "cascade-failure",
    title: "The Cascade Failure",
    scenario: "Greylisting from one ISP causes one IP after another to breach threshold. Fifteen IPs enter cooldown and queue depth climbs to 180k.",
    question: "Explain the cascade, the three interacting subsystems, and why increasing the threshold is wrong.",
    difficulty: 5,
    correctAnswerSummary: "ThresholdMonitor, PoolManager, and QueueManager/RetryHandler interact. Greylisting is a category problem, not a threshold problem.",
    tonyAnswer: "Greylisting creates 4.x.x soft bounces that are normal first-contact delays. ThresholdMonitor counts them, PoolManager removes breached IPs, and QueueManager/RetryHandler requeues retries. Each rotation increases load on remaining IPs, accelerating their breach. The fix is to classify GREYLIST separately, exclude it from reputation threshold calculations, and retry it on a shorter deliberate delay.",
    wrongAnswerExample: "Increase the bounce threshold to 15% or stop rotating on soft bounces.",
    unlocked: false,
    completed: false
  }
]);

write("activityFeed.json", [
  { id: 1, type: "commit", author: "Tony", message: "pushed commit to core/smtp_engine/smtp_server.py", timestamp: "2026-05-17T12:12:00Z", module: "SMTP Engine" },
  { id: 2, type: "pr", author: "Peter", message: "opened PR: add delivery report breakdown", timestamp: "2026-05-17T12:06:00Z", module: "Reporting" },
  { id: 3, type: "merge", author: "Tony", message: "merged branch: fix/dkim-fallback-alignment", timestamp: "2026-05-17T11:56:00Z", module: "Deliverability" },
  { id: 4, type: "ai", author: "Summit AI", message: "analyzed 3 new commits and updated Tony's profile", timestamp: "2026-05-17T11:42:00Z", module: "Contributor Profiles" },
  { id: 5, type: "incident", author: "Summit AI", message: "client issue traced: soft bounce spike root cause identified", timestamp: "2026-05-17T11:25:00Z", module: "Bounce Handler" },
  { id: 6, type: "commit", author: "Tony", message: "patched DMARC subdomain policy regression test", timestamp: "2026-05-17T10:58:00Z", module: "DNS Manager" },
  { id: 7, type: "review", author: "Tony", message: "left 10 comments on Peter's rate limiter PR", timestamp: "2026-05-17T10:34:00Z", module: "Rate Limiter" },
  { id: 8, type: "commit", author: "Peter", message: "added null handling to engagement click tracker", timestamp: "2026-05-17T09:50:00Z", module: "Reporting" },
  { id: 9, type: "ai", author: "Summit AI", message: "generated Week 3 onboarding gate questions", timestamp: "2026-05-17T09:31:00Z", module: "Onboarding" },
  { id: 10, type: "alert", author: "Summit AI", message: "detected Gmail reputation risk on two egress IPs", timestamp: "2026-05-17T08:44:00Z", module: "IP Pool Manager" },
  { id: 11, type: "commit", author: "Tony", message: "tightened queue spill recovery diagnostics", timestamp: "2026-05-16T21:10:00Z", module: "Queue Manager" },
  { id: 12, type: "pr", author: "Peter", message: "updated client account timezone validation", timestamp: "2026-05-16T19:05:00Z", module: "Client Accounts" },
  { id: 13, type: "ai", author: "Summit AI", message: "mapped module ownership for 10 subsystems", timestamp: "2026-05-16T17:40:00Z", module: "Repository Health" },
  { id: 14, type: "commit", author: "Tony", message: "added blacklist scan summary export", timestamp: "2026-05-16T15:26:00Z", module: "Deliverability" },
  { id: 15, type: "merge", author: "Tony", message: "merged hotfix: threshold monitor rolling window guard", timestamp: "2026-05-16T13:52:00Z", module: "Bounce Handler" },
  { id: 16, type: "commit", author: "Peter", message: "documented tier manager override behavior", timestamp: "2026-05-16T12:18:00Z", module: "Client Accounts" },
  { id: 17, type: "ai", author: "Summit AI", message: "ranked recent incidents by subsystem coupling", timestamp: "2026-05-16T10:33:00Z", module: "The Torch" },
  { id: 18, type: "alert", author: "Summit AI", message: "queue depth anomaly normalized after IP rotation", timestamp: "2026-05-16T09:12:00Z", module: "Queue Manager" },
  { id: 19, type: "commit", author: "Tony", message: "refined warmup schedule comments for new IPs", timestamp: "2026-05-15T22:37:00Z", module: "IP Pool Manager" },
  { id: 20, type: "pr", author: "Peter", message: "opened PR: account status badge in internal report", timestamp: "2026-05-15T20:15:00Z", module: "Reporting" }
]);
