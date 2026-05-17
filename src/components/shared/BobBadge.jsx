export default function BobBadge({ tone = "blue", children = "Summit AI" }) {
  const color = tone === "amber" ? "var(--accent-amber)" : "var(--accent-blue)";
  return (
    <span
      className="label inline-flex items-center gap-2 rounded border px-2.5 py-1 text-[10px]"
      style={{ borderColor: `${color}66`, color, background: `${color}14` }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />
      {children}
    </span>
  );
}
