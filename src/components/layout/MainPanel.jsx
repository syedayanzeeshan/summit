import { motion } from "framer-motion";

export default function MainPanel({ title, subtitle, children, accent = "blue" }) {
  const color = accent === "amber" ? "var(--accent-amber)" : "var(--text-primary)";

  return (
    <motion.section
      className="h-screen overflow-y-auto px-8 py-7"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      transition={{ duration: accent === "amber" ? 0.55 : 0.28, ease: "easeOut" }}
    >
      <header className="mb-7">
        <h1 className="font-heading text-[34px] font-bold leading-tight" style={{ color }}>
          {title}
        </h1>
        <p className="mt-2 max-w-3xl text-sm" style={{ color: "var(--text-secondary)" }}>
          {subtitle}
        </p>
      </header>
      {children}
    </motion.section>
  );
}
