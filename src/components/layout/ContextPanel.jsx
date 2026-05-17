import { useLocation } from "react-router-dom";
import { Area, AreaChart, PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from "recharts";
import ActivityFeed from "../shared/ActivityFeed.jsx";
import modules from "../../data/modules.json";
import clientEmails from "../../data/clientEmails.json";
import onboarding from "../../data/onboarding.json";
import torchChallenges from "../../data/torchChallenges.json";

const recentCommits = [
  "fix/dkim-fallback-alignment",
  "perf/queue-dns-prefetch",
  "guard/rate-limiter-rollover",
  "test/dmarc-subdomain-policy",
];

const healthTrend = [
  { x: 1, y: 70 },
  { x: 2, y: 76 },
  { x: 3, y: 82 },
  { x: 4, y: 79 },
  { x: 5, y: 87 },
  { x: 6, y: 84 },
  { x: 7, y: 91 },
];

export default function ContextPanel() {
  const { pathname } = useLocation();
  const content = getContext(pathname);

  return (
    <aside className="h-screen overflow-y-auto bg-[var(--bg-surface)] px-5 py-6">
      {content}
      <ActivityFeed />
    </aside>
  );
}

function getContext(pathname) {
  if (pathname === "/client-intake") return <ClientContext />;
  if (pathname === "/pre-task-briefing") return <BriefingContext />;
  if (pathname === "/pr-review") return <PRContext />;
  if (pathname === "/test-plans") return <TestPlanContext />;
  if (pathname === "/onboarding") return <OnboardingContext />;
  if (pathname === "/torch") return <TorchContext />;
  return <ContributorContext />;
}

function Section({ title, children }) {
  return (
    <section className="mb-5">
      <h2 className="font-heading text-base font-bold">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function ContributorContext() {
  return (
    <>
      <Section title="Module Ownership Map">
        <div className="space-y-2">
          {modules.map((m) => (
            <div key={m.name} className="flex items-center justify-between rounded-[8px] border border-[var(--border-subtle)] bg-[rgba(26,37,53,0.45)] px-3 py-2">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ background: m.owner === "Tony" ? "var(--accent-blue)" : "var(--accent-green)" }} />
                <span className="text-[11px] text-[var(--text-secondary)]">{m.name}</span>
              </div>
              <span className="label text-[9px] text-[var(--text-muted)]">{m.owner}</span>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Repository Health">
        <div className="space-y-2">
          {modules.slice(0, 8).map((m) => (
            <div key={m.name}>
              <div className="mb-1 flex justify-between text-[10px] text-[var(--text-muted)]">
                <span>{m.name}</span>
                <span>{m.health}</span>
              </div>
              <div className="h-1.5 rounded-full bg-[var(--bg-primary)]">
                <div className="h-full rounded-full bg-[var(--accent-blue)]" style={{ width: `${m.health}%` }} />
              </div>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}

function ClientContext() {
  const scenario = clientEmails[0];
  return (
    <>
      <Section title="Intake Signals">
        <div className="summit-card p-4">
          <div className="label text-[10px] text-[var(--text-muted)]">Default severity</div>
          <div className="mt-2 font-heading text-2xl text-[var(--accent-amber)]">HIGH</div>
          <p className="mt-2 text-[11px] leading-5 text-[var(--text-secondary)]">Estimated investigation time: 2 hours to root cause confirmation.</p>
        </div>
      </Section>
      <Section title="Highlighted Modules">
        <div className="space-y-2">
          {modules.map((m) => {
            const active = scenario.affectedModules.includes(m.name);
            return (
              <div key={m.name} className="rounded-[8px] border px-3 py-2 text-[11px]" style={{ borderColor: active ? "var(--accent-amber)" : "var(--border-subtle)", color: active ? "var(--text-primary)" : "var(--text-muted)", background: active ? "rgba(245,158,11,0.08)" : "transparent" }}>
                {m.name}
              </div>
            );
          })}
        </div>
      </Section>
    </>
  );
}

function BriefingContext() {
  return (
    <>
      <Section title="Relevant Files">
        <div className="space-y-2 text-[11px] text-[var(--text-secondary)]">
          {["core/ip_pool_manager/pool_manager.py", "core/bounce_handler/threshold_monitor.py", "core/smtp_engine/queue_manager.py", "core/deliverability/dkim_signer.py"].map((file) => (
            <div key={file} className="rounded-[8px] border border-[var(--border-subtle)] p-2">{file}</div>
          ))}
        </div>
      </Section>
      <Section title="Recent Commits">
        <div className="space-y-2">
          {recentCommits.map((commit) => <div key={commit} className="text-[11px] text-[var(--text-secondary)]">{commit}</div>)}
        </div>
      </Section>
    </>
  );
}

function PRContext() {
  return (
    <>
      <Section title="Standards Alignment">
        <div className="h-44">
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart innerRadius="70%" outerRadius="95%" data={[{ name: "score", value: 58, fill: "var(--accent-amber)" }]} startAngle={180} endAngle={0}>
              <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
              <RadialBar dataKey="value" cornerRadius={6} />
            </RadialBarChart>
          </ResponsiveContainer>
          <div className="-mt-20 text-center font-heading text-3xl text-[var(--accent-amber)]">58%</div>
        </div>
      </Section>
      <Section title="Issues Found">
        {["Blocking: 3", "Major: 3", "Minor: 4"].map((item) => <div key={item} className="mb-2 rounded-[8px] border border-[var(--border-subtle)] p-2 text-[11px] text-[var(--text-secondary)]">{item}</div>)}
      </Section>
    </>
  );
}

function TestPlanContext() {
  return (
    <>
      <Section title="Coverage Estimate">
        <div className="h-24">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={healthTrend}>
              <Area type="monotone" dataKey="y" stroke="var(--accent-green)" fill="rgba(16,185,129,0.18)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="font-heading text-2xl text-[var(--accent-green)]">86%</div>
      </Section>
      <Section title="Risk Areas">
        {["Thread safety", "Midnight rollover", "Retry-after contract", "Override downgrade path"].map((risk) => <div key={risk} className="mb-2 text-[11px] text-[var(--text-secondary)]">{risk}</div>)}
      </Section>
    </>
  );
}

function OnboardingContext() {
  const complete = onboarding.filter((w) => w.completed).length;
  return (
    <>
      <Section title="Overall Progress">
        <div className="h-2 rounded-full bg-[var(--bg-primary)]"><div className="h-full rounded-full bg-[var(--accent-green)]" style={{ width: `${(complete / onboarding.length) * 100}%` }} /></div>
        <div className="mt-2 text-[11px] text-[var(--text-secondary)]">{complete} of 6 weeks complete</div>
      </Section>
      <Section title="Tony's Note">
        <p className="rounded-[8px] border border-[var(--border-subtle)] bg-[rgba(26,37,53,0.45)] p-3 text-[11px] italic leading-5 text-[var(--text-secondary)]">
          This is a 15-year-old production system that sends millions of emails daily. Respect the code. Respect the history.
        </p>
        <p className="mt-3 text-[11px] text-[var(--text-muted)]">Estimated weeks to completion: 6</p>
      </Section>
    </>
  );
}

function TorchContext() {
  const complete = torchChallenges.filter((c) => c.completed).length;
  return (
    <>
      <Section title="Archive Stats">
        {["847 commits analyzed", "15 years of decisions", "6 critical subsystems", "Continuously learning"].map((stat) => <div key={stat} className="mb-2 rounded-[8px] border border-[rgba(245,158,11,0.22)] bg-[rgba(245,158,11,0.06)] p-2 text-[11px] text-[var(--text-secondary)]">{stat}</div>)}
      </Section>
      <Section title="Trial State">
        <p className="text-[12px] italic leading-6 text-[var(--accent-amber)]">The Torch burns whether or not you're ready.</p>
        <div className="mt-4 text-[11px] text-[var(--text-secondary)]">Progress: {complete} of 5 challenges completed</div>
      </Section>
    </>
  );
}
