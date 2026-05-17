import { useState } from "react";
import { motion } from "framer-motion";
import { Flame, Lock } from "lucide-react";
import MainPanel from "../components/layout/MainPanel.jsx";
import challengesData from "../data/torchChallenges.json";

export default function TheTorch() {
  const [challenges, setChallenges] = useState(challengesData);
  const [active, setActive] = useState(challenges[0]);
  const [answer, setAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const submit = () => {
    setSubmitted(true);
    setChallenges((items) => items.map((challenge, index) => {
      if (challenge.id === active.id) return { ...challenge, completed: true };
      if (index === challenges.findIndex((c) => c.id === active.id) + 1) return { ...challenge, unlocked: true };
      return challenge;
    }));
  };

  return (
    <MainPanel title="The Torch" subtitle="Tony's knowledge trial. There is no partial credit." accent="amber">
      <section className="mb-7 grid grid-cols-[360px_1fr] items-center gap-8">
        <div className="relative grid h-80 place-items-center">
          <motion.div
            className="absolute h-56 w-56 rounded-full border border-[rgba(245,158,11,0.42)]"
            animate={{ scale: [1, 1.08, 1], boxShadow: ["0 0 28px rgba(245,158,11,0.18)", "0 0 72px rgba(245,158,11,0.34)", "0 0 28px rgba(245,158,11,0.18)"] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="grid h-36 w-36 place-items-center rounded-full bg-[rgba(245,158,11,0.1)]"
            animate={{ scale: [1, 0.96, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            <Flame size={58} className="text-[var(--accent-amber)]" />
          </motion.div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {["847 commits analyzed", "15 years of decisions", "6 critical subsystems", "Continuously learning"].map((stat) => (
            <div key={stat} className="rounded-[8px] border border-[rgba(245,158,11,0.24)] bg-[rgba(245,158,11,0.07)] p-5">
              <div className="font-heading text-2xl text-[var(--accent-amber)]">{stat.split(" ")[0]}</div>
              <div className="mt-1 text-xs text-[var(--text-secondary)]">{stat.split(" ").slice(1).join(" ")}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-5 gap-3">
        {challenges.map((challenge, index) => (
          <motion.button key={challenge.id} whileHover={challenge.unlocked ? { y: -2 } : undefined} onClick={() => { if (challenge.unlocked) { setActive(challenge); setSubmitted(challenge.completed); setAnswer(""); } }} className="summit-card min-h-36 p-4 text-left" style={{ borderColor: active.id === challenge.id ? "var(--accent-amber)" : "var(--border-subtle)", opacity: challenge.unlocked ? 1 : 0.45 }}>
            <div className="mb-3 flex items-center justify-between">
              <span className="label text-[10px] text-[var(--accent-amber)]">Challenge {index + 1}</span>
              {!challenge.unlocked && <Lock size={15} />}
            </div>
            <h2 className="font-heading text-lg font-bold">{challenge.title}</h2>
            <div className="mt-4 flex gap-1">
              {Array.from({ length: 5 }).map((_, i) => <span key={i} className="h-1.5 w-5 rounded-full" style={{ background: i < challenge.difficulty ? "var(--accent-amber)" : "var(--border-subtle)" }} />)}
            </div>
          </motion.button>
        ))}
      </section>

      {active && (
        <motion.section key={active.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="summit-card mt-6 border-[rgba(245,158,11,0.28)] p-6">
          <div className="label text-[10px] text-[var(--accent-amber)]">Unlocked trial</div>
          <h2 className="mt-2 font-heading text-2xl font-bold">{active.title}</h2>
          <div className="mt-5 grid grid-cols-2 gap-5">
            <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4">
              <h3 className="label mb-3 text-[10px] text-[var(--text-muted)]">Scenario</h3>
              <p className="text-[12px] leading-6 text-[var(--text-secondary)]">{active.scenario}</p>
            </div>
            <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4">
              <h3 className="label mb-3 text-[10px] text-[var(--text-muted)]">Question</h3>
              <p className="text-[12px] leading-6 text-[var(--text-secondary)]">{active.question}</p>
            </div>
          </div>
          <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Answer as if production access depends on it..." className="mt-5 h-36 w-full resize-none rounded-[8px] border border-[rgba(245,158,11,0.28)] bg-[var(--bg-primary)] p-4 text-sm outline-none focus:border-[var(--accent-amber)]" />
          <button onClick={submit} className="mt-4 rounded-[8px] bg-[var(--accent-amber)] px-5 py-3 text-xs font-bold text-[var(--bg-primary)]">Submit Answer</button>

          {submitted && (
            <div className="mt-5 grid grid-cols-2 gap-5">
              <div className="rounded-[8px] border border-[rgba(245,158,11,0.28)] bg-[rgba(245,158,11,0.06)] p-4">
                <h3 className="font-heading text-lg text-[var(--accent-amber)]">Tony's Answer</h3>
                <p className="mt-3 text-[12px] leading-6 text-[var(--text-secondary)]">{active.tonyAnswer}</p>
              </div>
              <div className="rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-primary)] p-4">
                <h3 className="font-heading text-lg">Comparison</h3>
                <p className="mt-3 text-[12px] leading-6 text-[var(--text-secondary)]">{active.correctAnswerSummary}</p>
                <div className="mt-4 label text-[10px] text-[var(--text-muted)]">Wrong answer pattern</div>
                <p className="mt-2 text-[12px] text-[var(--text-muted)]">{active.wrongAnswerExample}</p>
              </div>
            </div>
          )}
        </motion.section>
      )}
    </MainPanel>
  );
}
