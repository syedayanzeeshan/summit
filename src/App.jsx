import { Navigate, Route, Routes } from "react-router-dom";
import AppShell from "./components/layout/AppShell.jsx";
import ContributorProfiles from "./pages/ContributorProfiles.jsx";
import ClientIntake from "./pages/ClientIntake.jsx";
import PreTaskBriefing from "./pages/PreTaskBriefing.jsx";
import PRReview from "./pages/PRReview.jsx";
import TestPlans from "./pages/TestPlans.jsx";
import Onboarding from "./pages/Onboarding.jsx";
import TheTorch from "./pages/TheTorch.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<ContributorProfiles />} />
        <Route path="/contributors" element={<ContributorProfiles />} />
        <Route path="/client-intake" element={<ClientIntake />} />
        <Route path="/pre-task-briefing" element={<PreTaskBriefing />} />
        <Route path="/pr-review" element={<PRReview />} />
        <Route path="/test-plans" element={<TestPlans />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/torch" element={<TheTorch />} />
      </Route>
      <Route path="*" element={<Navigate to="/contributors" replace />} />
    </Routes>
  );
}
