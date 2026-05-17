import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Copy } from "lucide-react";
import MainPanel from "../components/layout/MainPanel.jsx";
import LoadingSteps from "../components/shared/LoadingSteps.jsx";
import MarkdownBlock from "../components/shared/MarkdownBlock.jsx";
import SeverityBadge from "../components/shared/SeverityBadge.jsx";
import clientEmails from "../data/clientEmails.json";

const steps = [
  "Parsing client message...",
  "Identifying technical signals...",
  "Tracing through codebase...",
  "Cross-referencing contributor profiles...",
  "Generating investigation report...",
];
const delays = [500, 800, 1200, 800, 1000];

export default function ClientIntake() {
  const [selected, setSelected] = useState(null);
  const [text, setText] = useState("");
  const [activeStep, setActiveStep] = useState(0);
  const [done, setDone] = useState(false);
  const scenario = selected || clientEmails[0];

  const issueTitle = useMemo(() => scenario.generatedIssue.split("\n")[0].replace(/^#\s*/, ""), [scenario]);

  useEffect(() => {
    if (!selected) return;
    setDone(false);
    setActiveStep(0);
    let cancelled = false;
    let elapsed = 0;
    delays.forEach((delay, index) => {
      elapsed += delay;
      setTimeout(() => {
        if (cancelled) return;
        setActiveStep(index + 1);
        if (index === delays.length - 1) setDone(true);
      }, elapsed);
    });
    return () => {
      cancelled = true;
    };
  }, [selected]);

  const analyze = () => {
    const match = clientEmails.find((email) => text.toLowerCase().includes(email.subject.toLowerCase().split(" ")[0]));
    setSelected(match || clientEmails[0]);
  };

  return (
    <MainPanel title="Client Message Intake" subtitle="Paste a client email to begin automated investigation">
      <div className="mb-5 grid grid-cols-3 gap-4">
        {clientEmails.map((email, index) => (
          <motion.button key={email.id} whileHover={{ y: -2 }} onClick={() => { setSelected(email); setText(email.emailBody); }} className="summit-card p-4 text-left">
            <div className="label text-[10px] text-[var(--text-muted)]">Example {index + 1}</div>
            <div className="mt-3 font-heading text-lg font-bold">{email.subject}</div>
            <p className="mt-2 text-[11px] leading-5 text-[var(--text-secondary)]">{email.emailBody}</p>
          </motion.button>
        ))}
      </div>

      <div className="summit-card p-5">
        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste client email here..." className="h-36 w-full resize-none rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--border-active)]" />
        <button onClick={analyze} className="mt-4 rounded-[8px] bg-[var(--accent-blue)] px-5 py-3 text-xs font-bold">Analyze</button>
      </div>

      {selected && !done && <div className="mt-5"><LoadingSteps steps={steps} activeCount={activeStep} /></div>}

      {selected && done && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-5 space-y-5">
          <section className="summit-card border-[rgba(245,158,11,0.45)] p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-heading text-xl font-bold">Root Cause Summary</h2>
              <SeverityBadge value={scenario.severity} />
            </div>
            <p className="text-sm leading-7 text-[var(--text-secondary)]">{scenario.rootCause}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {scenario.affectedModules.map((module) => <span key={module} className="rounded border border-[var(--border-active)] px-2 py-1 text-[10px] text-[var(--text-secondary)]">{module}</span>)}
            </div>
          </section>

          <section className="summit-card p-5">
            <div className="mb-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div>
                <div className="label text-[10px] text-[var(--text-muted)]">Generated GitHub Issue</div>
                <h2 className="mt-1 font-heading text-xl font-bold">{issueTitle}</h2>
              </div>
              <button onClick={() => navigator.clipboard?.writeText(scenario.generatedIssue)} className="flex items-center gap-2 rounded-[8px] border border-[var(--border-active)] px-3 py-2 text-xs text-[var(--text-secondary)]">
                <Copy size={14} /> Copy Issue
              </button>
            </div>
            <MarkdownBlock text={scenario.generatedIssue} clamp />
          </section>

          <section className="summit-card p-5">
            <h2 className="font-heading text-xl font-bold">Investigation File Order</h2>
            <ol className="mt-4 space-y-2">
              {scenario.investigationOrder.map((file, index) => (
                <li key={file} className="flex gap-3 rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 text-xs text-[var(--text-secondary)]">
                  <span className="text-[var(--accent-blue)]">{index + 1}</span>{file}
                </li>
              ))}
            </ol>
          </section>
        </motion.div>
      )}
    </MainPanel>
  );
}
