/// <reference types="vite/client" />

/**
 * API Client & Services Transport Layer
 * Governs communication between frontend views and backend services.
 * - Strict mock vs real switching: determined exclusively by VITE_USE_MOCK_DATA.
 * - NO silent fallback: Network errors in real mode throw explicit ApiError.
 * - Artificial delay in mock mode for realistic UI loading state testing.
 * - Dev-only simulation parameters: ?simulate=loading and ?simulate=error.
 */

export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface ApiClientConfig {
  baseUrl: string;
  useMock: boolean;
  mockDelayMs: number;
}

/**
 * Reads configuration from Vite environment variables.
 * Default is mock mode unless VITE_USE_MOCK_DATA is explicitly set to 'false'.
 */
export function getApiConfig(): ApiClientConfig {
  const envMock = import.meta.env.VITE_USE_MOCK_DATA;
  const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

  // Strict check: only 'false' disables mock mode
  const useMock = envMock !== 'false';

  return {
    baseUrl,
    useMock,
    mockDelayMs: 200,
  };
}

/**
 * Helper to check URL query parameters for simulation during development/testing.
 */
function checkSimulation(): void {
  if (typeof window === 'undefined' || !window.location) return;

  const params = new URLSearchParams(window.location.search);

  if (params.get('simulate') === 'error') {
    throw new ApiError('Simulated network failure triggered by ?simulate=error query parameter.', 500);
  }
}

/**
 * Core API transport client.
 */
export const apiClient = {
  /**
   * Generic GET request handler.
   * If mock mode is active, resolves mockHandler with artificial delay.
   * If real mode is active, performs actual fetch with NO fallback to mock.
   */
  async get<T>(endpoint: string, mockHandler: () => T | Promise<T>): Promise<T> {
    const config = getApiConfig();

    // Dev-only simulation checks
    checkSimulation();

    // Check for simulate=loading query param
    if (typeof window !== 'undefined' && window.location) {
      const params = new URLSearchParams(window.location.search);
      if (params.get('simulate') === 'loading') {
        // Return a promise that never resolves to test loading state visually
        return new Promise<T>(() => {});
      }
    }

    if (config.useMock) {
      // Artificial delay in mock mode
      await new Promise((resolve) => setTimeout(resolve, config.mockDelayMs));
      return mockHandler();
    }

    // Real API mode: fetch directly from FastAPI backend
    const url = `${config.baseUrl}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
    let response: Response;

    try {
      response = await fetch(url, {
        headers: {
          Accept: 'application/json',
        },
      });
    } catch (err) {
      // Strict rule: NO SILENT FALLBACK TO MOCK
      const networkMessage = err instanceof Error ? err.message : 'Network unreachable';
      throw new ApiError(`Failed to connect to backend at ${url}: ${networkMessage}`, 0);
    }

    if (!response.ok) {
      let errorBody: string;
      try {
        errorBody = await response.text();
      } catch {
        errorBody = response.statusText;
      }
      throw new ApiError(
        `Backend returned status ${response.status} for ${endpoint}: ${errorBody}`,
        response.status
      );
    }

    return response.json();
  },
};

