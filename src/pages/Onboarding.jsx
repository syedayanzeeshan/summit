import { useState } from "react";
import { CheckCircle2, Lock } from "lucide-react";
import MainPanel from "../components/layout/MainPanel.jsx";
import weeksData from "../data/onboarding.json";

export default function Onboarding() {
  const [weeks, setWeeks] = useState(weeksData);
  const current = weeks.find((w) => !w.completed) || weeks[weeks.length - 1];

  const markComplete = () => {
    setWeeks((items) => items.map((w) => w.weekNumber === current.weekNumber ? { ...w, completed: true } : w));
  };

  return (
    <MainPanel title="Developer Onboarding" subtitle={`Peter's learning path — Week ${current.weekNumber} of 6`}>
      <div className="mb-6 flex items-center gap-2">
        {weeks.map((week) => (
          <div key={week.weekNumber} className="flex-1">
            <div className="mb-2 flex justify-between text-[10px] text-[var(--text-muted)]"><span>Week {week.weekNumber}</span>{week.completed && <CheckCircle2 size={13} className="text-[var(--accent-green)]" />}</div>
            <div className="h-2 rounded-full bg-[var(--bg-surface)]"><div className="h-full rounded-full" style={{ width: week.completed || week.weekNumber === current.weekNumber ? "100%" : "0%", background: week.completed ? "var(--accent-green)" : "var(--accent-blue)" }} /></div>
          </div>
        ))}
      </div>

      <section className="summit-card p-6">
        <div className="label text-[10px] text-[var(--text-muted)]">Current week</div>
        <h2 className="mt-2 font-heading text-2xl font-bold">{current.title}</h2>
        <p className="mt-1 text-sm text-[var(--accent-blue)]">{current.focusArea}</p>
        <p className="mt-4 border-l-2 border-[var(--border-active)] pl-4 text-[12px] italic leading-6 text-[var(--text-secondary)]">{current.whyFirst}</p>
        <div className="mt-6 grid grid-cols-2 gap-5">
          <Block title="Files To Study">{current.filesToStudy.map((file) => <button key={file} className="block w-full rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 text-left text-[11px] text-[var(--text-secondary)]">{file}</button>)}</Block>
          <Block title="Explanation Questions">{current.explanationQuestions.map((q, i) => <div key={q} className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-3 text-[11px] leading-5 text-[var(--text-secondary)]">{i + 1}. {q}</div>)}</Block>
        </div>
        <div className="mt-5 rounded-[8px] border border-[var(--border-active)] bg-[rgba(59,130,246,0.08)] p-4">
          <div className="label mb-2 text-[10px] text-[var(--accent-blue)]">Hands-on task</div>
          <p className="text-[12px] leading-6 text-[var(--text-secondary)]">{current.handsOnTask}</p>
        </div>
        <button onClick={markComplete} className="mt-5 rounded-[8px] bg-[var(--accent-green)] px-5 py-3 text-xs font-bold">Mark Complete</button>
      </section>

      <div className="mt-5 grid grid-cols-2 gap-4">
        {weeks.filter((w) => w.weekNumber !== current.weekNumber).map((week) => {
          const locked = !week.completed && week.weekNumber > current.weekNumber;
          return (
            <div key={week.weekNumber} className="summit-card p-4 opacity-80">
              <div className="flex items-center gap-2 text-[12px] text-[var(--text-secondary)]">{week.completed ? <CheckCircle2 size={15} className="text-[var(--accent-green)]" /> : locked ? <Lock size={15} /> : null} Week {week.weekNumber}</div>
              <div className="mt-2 font-heading text-lg">{week.title}</div>
            </div>
          );
        })}
      </div>
    </MainPanel>
  );
}

function Block({ title, children }) {
  return (
    <div>
      <h3 className="label mb-3 text-[10px] text-[var(--text-muted)]">{title}</h3>
      <div className="space-y-2">{children}</div>
    </div>
  );
}
