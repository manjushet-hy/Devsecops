/**
 * Policy Service (Milestone M6)
 * Exposes GET /api/policy-decisions endpoint contract.
 * Retrieves Kubernetes admission control audit logs and policy enforcement events from Kyverno.
 */

import { apiClient, ApiError } from './api';
import { MOCK_POLICY_DECISIONS } from './mockData';
import { PolicyDecision } from '../types/models';

export const policyService = {
  /**
   * Fetches the complete log of Kyverno admission control decisions.
   * Maps to GET /api/policy-decisions.
   */
  async getPolicyDecisions(): Promise<PolicyDecision[]> {
    return apiClient.get<PolicyDecision[]>('/api/policy-decisions', () => {
      return [...MOCK_POLICY_DECISIONS];
    });
  },

  /**
   * Fetches a specific admission decision by unique ID.
   */
  async getDecisionById(id: string): Promise<PolicyDecision> {
    return apiClient.get<PolicyDecision>(`/api/policy-decisions/${id}`, () => {
      const match = MOCK_POLICY_DECISIONS.find((d) => d.id === id);
      if (!match) {
        throw new ApiError(`Policy decision #${id} not found`, 404);
      }
      return match;
    });
  },
};

