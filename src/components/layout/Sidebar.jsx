import {
  CheckCircle2,
  ClipboardList,
  Code2,
  Flame,
  GraduationCap,
  Mail,
  UserRound,
} from "lucide-react";
import { motion } from "framer-motion";
import { NavLink } from "react-router-dom";

const navItems = [
  { to: "/contributors", label: "Contributor Profiles", icon: UserRound },
  { to: "/client-intake", label: "Client Intake", icon: Mail },
  { to: "/pre-task-briefing", label: "Pre-Task Briefing", icon: ClipboardList },
  { to: "/pr-review", label: "PR Review", icon: Code2 },
  { to: "/test-plans", label: "Test Plans", icon: CheckCircle2 },
  { to: "/onboarding", label: "Onboarding", icon: GraduationCap },
];

export default function Sidebar() {
  return (
    <aside className="h-screen border-r panel-border bg-[var(--bg-surface)] px-4 py-5">
      <div className="mb-8 px-2">
        <div className="font-heading text-[28px] font-extrabold tracking-normal text-[var(--text-primary)]">
          SUMMIT
        </div>
        <div className="label mt-1 text-[10px] text-[var(--text-muted)]">Engineering Intelligence</div>
      </div>

      <nav className="space-y-1">
        {navItems.map((item) => (
          <SidebarLink key={item.to} {...item} />
        ))}
        <div className="my-5 border-t border-[var(--border-subtle)]" />
        <SidebarLink to="/torch" label="The Torch" icon={Flame} amber />
      </nav>
    </aside>
  );
}

function SidebarLink({ to, label, icon: Icon, amber = false }) {
  return (
    <NavLink to={to}>
      {({ isActive }) => (
        <motion.div
          className="relative flex h-11 items-center gap-3 rounded-r-[8px] px-3 text-[12px] transition-colors"
          animate={{
            backgroundColor: isActive ? "rgba(45, 74, 110, 0.34)" : "rgba(0,0,0,0)",
          }}
        >
          {isActive && (
            <motion.span
              layoutId="sidebar-active"
              className="absolute left-0 top-1/2 h-7 w-[3px] -translate-y-1/2 rounded-full"
              style={{ background: amber ? "var(--accent-amber)" : "var(--accent-blue)" }}
            />
          )}
          <Icon
            size={17}
            strokeWidth={1.8}
            style={{ color: amber ? "var(--accent-amber)" : isActive ? "var(--accent-blue)" : "var(--text-secondary)" }}
          />
          <span style={{ color: isActive ? "var(--text-primary)" : "var(--text-secondary)" }}>
            {label}
          </span>
        </motion.div>
      )}
    </NavLink>
  );
}
