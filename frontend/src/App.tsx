/**
 * App Root Component
 * Sets up client-side routing across all 7 dashboard views inside the SOC AppShell.
 * Wraps the entire tree with ThemeProvider to support dark/light theming.
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AppShell } from './components/layout/AppShell';

// Page Views
import { OverviewPage } from './pages/overview/OverviewPage';
import { PipelineRunsPage } from './pages/pipeline-runs/PipelineRunsPage';
import { FindingsPage } from './pages/findings/FindingsPage';
import { StageAnalysisPage } from './pages/stage-analysis/StageAnalysisPage';
import { FixChecklistPage } from './pages/fix-checklist/FixChecklistPage';
import { RuntimePolicyPage } from './pages/runtime-policy/RuntimePolicyPage';
import { EvidencePage } from './pages/evidence/EvidencePage';

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<OverviewPage />} />
            <Route path="/runs" element={<PipelineRunsPage />} />
            <Route path="/findings" element={<FindingsPage />} />
            <Route path="/stages" element={<StageAnalysisPage />} />
            <Route path="/checklist" element={<FixChecklistPage />} />
            <Route path="/runtime-policy" element={<RuntimePolicyPage />} />
            <Route path="/policy" element={<RuntimePolicyPage />} />
            <Route path="/evidence" element={<EvidencePage />} />
            {/* Catch-all redirect to Overview */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;

