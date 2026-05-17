import { motion } from "framer-motion";
import activity from "../../data/activityFeed.json";

const colorByAuthor = {
  Tony: "var(--accent-blue)",
  Peter: "var(--accent-green)",
  "Summit AI": "var(--accent-purple)",
};

function relativeTime(ts) {
  const minutes = Math.max(1, Math.round((new Date("2026-05-17T12:20:00Z") - new Date(ts)) / 60000));
  if (minutes < 60) return `${minutes} minutes ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
}

export default function ActivityFeed() {
  return (
    <section className="mt-6 border-t border-[var(--border-subtle)] pt-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-heading text-base font-bold">Live Activity</h3>
        <span className="label text-[10px] text-[var(--text-muted)]">Newest first</span>
      </div>
      <div className="space-y-3">
        {activity.slice(0, 5).map((event, index) => (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.12 }}
            className="rounded-[8px] border border-[var(--border-subtle)] bg-[rgba(26,37,53,0.45)] p-3"
          >
            <div className="flex items-start gap-2">
              <span
                className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                style={{ background: colorByAuthor[event.author] || "var(--accent-blue)" }}
              />
              <div>
                <p className="text-[11px] leading-5 text-[var(--text-secondary)]">{event.message}</p>
                <div className="label mt-2 text-[9px] text-[var(--text-muted)]">{relativeTime(event.timestamp)} / {event.module}</div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
