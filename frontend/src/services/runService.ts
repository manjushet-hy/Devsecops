/**
 * Pipeline Run Service
 * Exposes GET /api/runs and GET /api/runs/{id} endpoint contracts.
 * Retrieves historical CI/CD pipeline runs and individual run execution details.
 */

import { apiClient, ApiError } from './api';
import { MOCK_RUNS } from './mockData';
import { Run } from '../types/models';

export const runService = {
  /**
   * Fetches the catalog of historical pipeline runs.
   * Maps to GET /api/runs.
   */
  async getRuns(): Promise<Run[]> {
    return apiClient.get<Run[]>('/api/runs', () => {
      return [...MOCK_RUNS];
    });
  },

  /**
   * Fetches an individual run by numerical identifier.
   * Maps to GET /api/runs/{id}.
   */
  async getRunById(id: number): Promise<Run> {
    return apiClient.get<Run>(`/api/runs/${id}`, () => {
      const run = MOCK_RUNS.find((r) => r.id === id);
      if (!run) {
        throw new ApiError(`Run with ID #${id} not found`, 404);
      }
      return run;
    });
  },
};

