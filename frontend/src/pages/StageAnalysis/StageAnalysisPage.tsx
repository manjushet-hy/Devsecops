/**
 * Pipeline Stage Analysis Page (Milestone M5)
 * Deep-dive audit into each of the 7 security pipeline tools:
 * Gitleaks, SonarCloud, Checkov, Trivy, Cosign, Kyverno, and OWASP ZAP.
 * Features:
 * - Interactive horizontal tool tab navigation bar with keyboard accessibility
 * - 4-card KPI metric overview (before/after delta, pass rate, latency, critical resolved)
 * - Automated gate rule enforcement callout with fail-secure abort rationale
 * - Before-and-after visual vulnerability comparison bars
 * - Developer mistake callouts, prevention practices, and academic viva defense insights
 * - Asynchronous data hydration via stageAnalysisService with loading and error states
 * - Deep linking support via ?tool= URL search parameter
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '../../components/layout/PageHeader';
import { SkeletonLoader } from '../../components/common/SkeletonLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { EmptyState } from '../../components/common/EmptyState';
import { ToolTabNav } from './components/ToolTabNav';
import { ToolMetricsOverview } from './components/ToolMetricsOverview';
import { GateRuleCallout } from './components/GateRuleCallout';
import { ToolComparisonVisual } from './components/ToolComparisonVisual';
import { DeveloperPreventionCard } from './components/DeveloperPreventionCard';
import { useAsync } from '../../hooks/useAsync';
import { stageAnalysisService } from '../../services/stageAnalysisService';
import { ToolAnalysis } from '../../types/models';

export const StageAnalysisPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const toolParam = searchParams.get('tool');

  // Fetch all tool analyses from service layer
  const fetchToolAnalyses = useCallback(async (): Promise<ToolAnalysis[]> => {
    return stageAnalysisService.getStageAnalysis();
  }, []);

  const { data: tools, loading, error, execute } = useAsync<ToolAnalysis[]>(fetchToolAnalyses);

  // Active selected tool
  const [activeToolName, setActiveToolName] = useState<string>(toolParam || 'Gitleaks');

  // Sync toolParam when query param changes externally
  useEffect(() => {
    if (toolParam) {
      setActiveToolName(toolParam);
    }
  }, [toolParam]);

  // Handle user tab selection
  const handleSelectTool = (toolName: string) => {
    setActiveToolName(toolName);
    setSearchParams({ tool: toolName });
  };

  // Find active tool record
  const activeTool = useMemo(() => {
    if (!tools || tools.length === 0) return null;
    const match = tools.find(
      (t) => t.tool.toLowerCase() === activeToolName.toLowerCase()
    );
    return match || tools[0];
  }, [tools, activeToolName]);

  if (loading) {
    return (
      <div data-testid="stage-analysis-loading-state" className="space-y-6 animate-fade-in">
        <PageHeader
          title="Pipeline Stage Analysis"
          description="Tool-by-tool audit deep dives with gate enforcement rules, before-and-after vulnerability elimination, historical scan pass rates, and developer mistake prevention advice."
          section="Analysis"
        />
        <SkeletonLoader className="h-12 w-full" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SkeletonLoader className="h-28" />
          <SkeletonLoader className="h-28" />
          <SkeletonLoader className="h-28" />
          <SkeletonLoader className="h-28" />
        </div>
        <SkeletonLoader className="h-44" />
        <SkeletonLoader className="h-64" />
      </div>
    );
  }

  if (error || !tools || tools.length === 0) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader
          title="Pipeline Stage Analysis"
          description="Tool-by-tool audit deep dives with gate enforcement rules, before-and-after vulnerability elimination, historical scan pass rates, and developer mistake prevention advice."
          section="Analysis"
        />
        <ErrorState
          title="Failed to load stage analysis metrics"
          message={error?.message || 'Unable to retrieve tool analysis records from the service layer.'}
          onRetry={execute}
        />
      </div>
    );
  }

  if (!activeTool) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader
          title="Pipeline Stage Analysis"
          description="Tool-by-tool audit deep dives with gate enforcement rules, before-and-after vulnerability elimination, historical scan pass rates, and developer mistake prevention advice."
          section="Analysis"
        />
        <EmptyState
          title="No Tool Selected"
          description="Please choose a security tool from the navigation bar above."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in">
      {/* Page Header */}
      <PageHeader
        title="Pipeline Stage Analysis"
        description="Tool-by-tool audit deep dives with gate enforcement rules, before-and-after vulnerability elimination, historical scan pass rates, and developer mistake prevention advice."
        section="Analysis"
      />

      {/* Horizontal Tool Tab Navigation */}
      <ToolTabNav
        tools={tools}
        activeTool={activeTool.tool}
        onSelectTool={handleSelectTool}
      />

      {/* Active Tool Deep Dive Content Panel */}
      <div
        role="tabpanel"
        id={`tool-panel-${activeTool.tool.toLowerCase().replace(/\s+/g, '-')}`}
        aria-labelledby={`tool-tab-${activeTool.tool.toLowerCase().replace(/\s+/g, '-')}`}
        data-testid={`tool-panel-${activeTool.tool.toLowerCase().replace(/\s+/g, '-')}`}
        className="space-y-6"
      >
        {/* 4-Card Tool Metrics KPI Overview */}
        <ToolMetricsOverview analysis={activeTool} />

        {/* Gate Enforcement Rule Callout */}
        <GateRuleCallout analysis={activeTool} />

        {/* Visual Before vs. After Comparison */}
        <ToolComparisonVisual analysis={activeTool} />

        {/* Developer Guidance & Viva Defense Insights */}
        <DeveloperPreventionCard analysis={activeTool} />
      </div>
    </div>
  );
};
