import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ApiError, getApiConfig } from '../api';
import { summaryService } from '../summaryService';
import { runService } from '../runService';
import { MOCK_METRIC_SUMMARY } from '../mockData';

describe('API Transport Layer & Service Contracts', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  describe('Configuration & Modes', () => {
    it('defaults to mock mode when VITE_USE_MOCK_DATA is not set to false', () => {
      const config = getApiConfig();
      expect(config.useMock).toBe(true);
      expect(config.baseUrl).toBe('http://localhost:8000');
    });

    it('switches to real API mode when VITE_USE_MOCK_DATA is set to false', () => {
      vi.stubEnv('VITE_USE_MOCK_DATA', 'false');
      vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:8000');
      const config = getApiConfig();
      expect(config.useMock).toBe(false);
      expect(config.baseUrl).toBe('http://localhost:8000');
    });
  });

  describe('Mock Mode Services Execution', () => {
    it('summaryService.getSummary returns MOCK_METRIC_SUMMARY', async () => {
      const summary = await summaryService.getSummary();
      expect(summary).toBeDefined();
      expect(summary.headline.totalEliminated).toBe(52);
      expect(summary.kpis.length).toBe(4);
      expect(summary.stages.length).toBe(6);
      expect(summary.latestRun.id).toBe(42);
    });

    it('runService.getRuns returns all 5 historical runs', async () => {
      const runs = await runService.getRuns();
      expect(runs.length).toBe(5);
      expect(runs[0].id).toBe(42);
      expect(runs[0].status).toBe('Passed');
      expect(runs[1].id).toBe(41);
      expect(runs[1].status).toBe('Failed');
    });

    it('runService.getRunById returns specific run or throws 404', async () => {
      const run42 = await runService.getRunById(42);
      expect(run42.id).toBe(42);
      expect(run42.commitHash).toBe('a7c92e1');

      await expect(runService.getRunById(999)).rejects.toThrow(ApiError);
    });
  });

  describe('Real API Mode & Error Handling (No Silent Fallback)', () => {
    it('performs real fetch and deserializes JSON response successfully', async () => {
      vi.stubEnv('VITE_USE_MOCK_DATA', 'false');
      vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:8000');

      const mockFetch = vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => MOCK_METRIC_SUMMARY,
      });
      vi.stubGlobal('fetch', mockFetch);

      const summary = await summaryService.getSummary();
      expect(mockFetch).toHaveBeenCalledWith('http://localhost:8000/api/summary', {
        headers: { Accept: 'application/json' },
      });
      expect(summary.headline.totalEliminated).toBe(52);
    });

    it('throws ApiError with status 0 on network connection failure (no silent fallback)', async () => {
      vi.stubEnv('VITE_USE_MOCK_DATA', 'false');
      vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:8000');

      const mockFetch = vi.fn().mockRejectedValue(new Error('Connection refused'));
      vi.stubGlobal('fetch', mockFetch);

      await expect(summaryService.getSummary()).rejects.toThrow(
        /Failed to connect to backend at http:\/\/localhost:8000\/api\/summary: Connection refused/
      );
    });

    it('throws ApiError with HTTP status code when server returns error status', async () => {
      vi.stubEnv('VITE_USE_MOCK_DATA', 'false');
      vi.stubEnv('VITE_API_BASE_URL', 'http://localhost:8000');

      const mockFetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 503,
        statusText: 'Service Unavailable',
        text: async () => 'Backend database undergoing maintenance',
      });
      vi.stubGlobal('fetch', mockFetch);

      await expect(runService.getRuns()).rejects.toThrow(ApiError);
      try {
        await runService.getRuns();
      } catch (err) {
        expect(err).toBeInstanceOf(ApiError);
        expect((err as ApiError).statusCode).toBe(503);
      }
    });
  });
});

