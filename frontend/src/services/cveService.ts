/**
 * CVE Intelligence Service (Milestones B2 & M4)
 * Exposes GET /api/cves/{cve_id} endpoint contract.
 * Queries National Vulnerability Database (NVD) intelligence:
 * - CVSS v3.1 base score, severity rating, and vector
 * - CWE weakness classifications
 * - CISA Known Exploited Vulnerability (KEV) status
 * - Official reference links
 */

import { apiClient, ApiError } from './api';
import { MOCK_CVE_LOG4SHELL } from './mockData';
import { CveDetail } from '../types/models';

export const cveService = {
  /**
   * Fetches enriched NVD vulnerability record for a CVE identifier (e.g., CVE-2021-44228).
   * Maps to GET /api/cves/{cve_id}.
   */
  async getCveDetails(cveId: string): Promise<CveDetail> {
    const normalizedId = cveId.trim().toUpperCase();

    return apiClient.get<CveDetail>(`/api/cves/${normalizedId}`, () => {
      // Mock fallback: if querying Log4Shell, return verified record; otherwise return simulated record
      if (normalizedId === 'CVE-2021-44228') {
        return { ...MOCK_CVE_LOG4SHELL };
      }

      // Check if ID matches valid format
      if (!/^CVE-\d{4}-\d{4,}$/.test(normalizedId)) {
        throw new ApiError(`Invalid CVE ID format: ${cveId}. Expected format: CVE-YYYY-NNNN`, 422);
      }

      return {
        id: normalizedId,
        published: '2021-06-15T00:00:00.000',
        lastModified: '2026-11-20T00:00:00.000',
        status: 'Analyzed',
        description: `National Vulnerability Database analysis for ${normalizedId}.`,
        cvss: {
          score: 8.8,
          severity: 'HIGH',
          vector: 'CVSS:3.1/AV:N/AC:L/PR:L/UI:N/S:U/C:H/I:H/A:H',
          version: 'V31',
        },
        cwe: ['CWE-20'],
        referenceCount: 14,
        knownExploited: {
          flag: false,
          added: null,
          name: null,
        },
      };
    });
  },
};
