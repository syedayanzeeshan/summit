import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar.jsx";
import ContextPanel from "./ContextPanel.jsx";

export default function AppShell() {
  const location = useLocation();
  const isTorch = location.pathname === "/torch";

  return (
    <div
      className="grid min-h-screen"
      style={{
        gridTemplateColumns: "220px minmax(0, 1fr) 300px",
        background: isTorch
          ? "radial-gradient(circle at 62% 18%, rgba(245, 158, 11, 0.12), transparent 32%), var(--bg-primary)"
          : "radial-gradient(circle at 50% 0%, rgba(59, 130, 246, 0.12), transparent 30%), var(--bg-primary)",
      }}
    >
      <Sidebar />
      <main className="min-w-0 border-x panel-border">
        <Outlet />
      </main>
      <ContextPanel />
    </div>
  );
}
