/**
 * Evidence Service (Milestone M7)
 * Exposes GET /api/evidence endpoint contract.
 * Retrieves compliance audit evidence artifacts, cryptographic signatures, and scan reports from Run #42.
 */

import { apiClient, ApiError } from './api';
import { MOCK_EVIDENCE } from './mockData';
import { EvidenceItem } from '../types/models';

export const evidenceService = {
  /**
   * Fetches the complete list of compliance audit artifacts.
   * Maps to GET /api/evidence.
   */
  async getEvidence(): Promise<EvidenceItem[]> {
    return apiClient.get<EvidenceItem[]>('/api/evidence', () => {
      return [...MOCK_EVIDENCE];
    });
  },

  /**
   * Fetches a specific evidence item by unique ID.
   */
  async getEvidenceById(id: string): Promise<EvidenceItem> {
    return apiClient.get<EvidenceItem>(`/api/evidence/${id}`, () => {
      const match = MOCK_EVIDENCE.find((e) => e.id === id);
      if (!match) {
        throw new ApiError(`Evidence artifact #${id} not found`, 404);
      }
      return match;
    });
  },
};

