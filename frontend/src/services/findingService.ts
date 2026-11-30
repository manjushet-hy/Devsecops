/**
 * Finding Service (Milestone M4)
 * Exposes GET /api/findings endpoint contract.
 * Retrieves detected security vulnerabilities, secret leaks, and misconfigurations across all pipeline tools.
 */

import { apiClient, ApiError } from './api';
import { MOCK_FINDINGS } from './mockData';
import { Finding } from '../types/models';

export const findingService = {
  /**
   * Fetches the complete catalog of security findings across all scanning tools.
   * Maps to GET /api/findings.
   */
  async getFindings(): Promise<Finding[]> {
    return apiClient.get<Finding[]>('/api/findings', () => {
      return [...MOCK_FINDINGS];
    });
  },

  /**
   * Fetches a specific finding by unique identifier.
   */
  async getFindingById(id: string): Promise<Finding> {
    return apiClient.get<Finding>(`/api/findings/${id}`, () => {
      const finding = MOCK_FINDINGS.find((f) => f.id === id);
      if (!finding) {
        throw new ApiError(`Finding #${id} not found`, 404);
      }
      return finding;
    });
  },
};
