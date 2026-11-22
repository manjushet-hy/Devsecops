/**
 * Summary Service
 * Exposes GET /api/summary endpoint contract.
 * Retrieves top-level KPI metrics, before/after figures, tool remediations, and timing summaries.
 */

import { apiClient } from './api';
import { MOCK_METRIC_SUMMARY } from './mockData';
import { MetricSummary } from '../types/models';

export const summaryService = {
  /**
   * Fetches the aggregated dashboard summary.
   * Maps to GET /api/summary.
   */
  async getSummary(): Promise<MetricSummary> {
    return apiClient.get<MetricSummary>('/api/summary', () => {
      return MOCK_METRIC_SUMMARY;
    });
  },
};

