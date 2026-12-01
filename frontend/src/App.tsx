/**
 * App Root Component
 * Sets up route-level React.lazy code splitting across all 7 dashboard views inside AppShell.
 * Wraps the entire tree with ThemeProvider to support dark/light theming.
 */

import React, { lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AppShell } from './components/layout/AppShell';

function lazyPage<T extends Record<string, React.ComponentType>>(
  loader: () => Promise<T>,
  exportName: keyof T
) {
  return lazy(async () => {
    const mod = await loader();
    return { default: mod[exportName] };
  });
}

// Route-split page views
const OverviewPage = lazyPage(() => import('./pages/overview/OverviewPage'), 'OverviewPage');
const PipelineRunsPage = lazyPage(
  () => import('./pages/pipeline-runs/PipelineRunsPage'),
  'PipelineRunsPage'
);
const FindingsPage = lazyPage(() => import('./pages/findings/FindingsPage'), 'FindingsPage');
const StageAnalysisPage = lazyPage(
  () => import('./pages/stage-analysis/StageAnalysisPage'),
  'StageAnalysisPage'
);
const FixChecklistPage = lazyPage(
  () => import('./pages/fix-checklist/FixChecklistPage'),
  'FixChecklistPage'
);
const RuntimePolicyPage = lazyPage(
  () => import('./pages/runtime-policy/RuntimePolicyPage'),
  'RuntimePolicyPage'
);
const EvidencePage = lazyPage(() => import('./pages/evidence/EvidencePage'), 'EvidencePage');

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
