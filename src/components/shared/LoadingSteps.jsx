import { motion } from "framer-motion";

export default function LoadingSteps({ steps, activeCount }) {
  return (
    <div className="summit-card p-4">
      <div className="label mb-4 text-[10px] text-[var(--text-muted)]">Investigation Pipeline</div>
      <div className="space-y-3">
        {steps.map((step, index) => (
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: index < activeCount ? 1 : 0.25, y: 0 }}
            className="flex items-center gap-3 text-sm"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: index < activeCount ? "var(--accent-blue)" : "var(--border-active)" }}
            />
            <span style={{ color: index < activeCount ? "var(--text-primary)" : "var(--text-muted)" }}>
              {step}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
