/**
 * Stage Analysis Service (Milestone M5)
 * Exposes GET /api/stage-analysis endpoint contract.
 * Retrieves tool-level security metrics, gate enforcement rules, scan durations, and developer guidance.
 */

import { apiClient, ApiError } from './api';
import { MOCK_STAGE_ANALYSIS } from './mockData';
import { ToolAnalysis } from '../types/models';

export const stageAnalysisService = {
  /**
   * Fetches the complete list of per-tool stage analyses.
   * Maps to GET /api/stage-analysis.
   */
  async getStageAnalysis(): Promise<ToolAnalysis[]> {
    return apiClient.get<ToolAnalysis[]>('/api/stage-analysis', () => {
      return [...MOCK_STAGE_ANALYSIS];
    });
  },

  /**
   * Fetches analysis metrics for a specific tool by name.
   */
  async getToolAnalysis(toolName: string): Promise<ToolAnalysis> {
    return apiClient.get<ToolAnalysis>(`/api/stage-analysis/${encodeURIComponent(toolName)}`, () => {
      const match = MOCK_STAGE_ANALYSIS.find(
        (t) => t.tool.toLowerCase() === toolName.toLowerCase()
      );
      if (!match) {
        throw new ApiError(`Tool analysis for '${toolName}' not found`, 404);
      }
      return match;
    });
  },
};

