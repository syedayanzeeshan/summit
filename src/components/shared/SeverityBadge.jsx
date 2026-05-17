const styles = {
  high: ["rgba(245, 158, 11, 0.16)", "var(--accent-amber)", "HIGH"],
  medium: ["rgba(59, 130, 246, 0.16)", "var(--accent-blue)", "MEDIUM"],
  low: ["rgba(16, 185, 129, 0.16)", "var(--accent-green)", "LOW"],
  BLOCKING: ["rgba(245, 158, 11, 0.18)", "var(--accent-amber)", "BLOCKING"],
  MAJOR: ["rgba(59, 130, 246, 0.18)", "var(--accent-blue)", "MAJOR"],
  MINOR: ["rgba(16, 185, 129, 0.18)", "var(--accent-green)", "MINOR"],
};

export default function SeverityBadge({ value }) {
  const [bg, color, label] = styles[value] || styles.medium;
  return (
    <span
      className="label inline-flex items-center rounded px-2 py-1 text-[10px] font-bold"
      style={{ background: bg, color }}
    >
      {label}
    </span>
  );
}
