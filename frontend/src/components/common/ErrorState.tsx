/**
 * Error State Component
 * Displayed when an API request fails.
 * Includes explicit error messaging and an interactive retry trigger for resilient UX.
 */

import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Pipeline Data Error',
  message = 'Failed to load security pipeline data. Please verify network connectivity.',
  onRetry,
  className = '',
}) => {
  const handleRetry = () => {
    if (typeof window !== 'undefined' && window.location.search.includes('simulate=error')) {
      const url = new URL(window.location.href);
      url.searchParams.delete('simulate');
      window.history.replaceState({}, '', url.toString());
    }
    onRetry?.();
  };

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50/50 p-8 text-center dark:border-red-900/50 dark:bg-red-950/20 ${className}`}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-3 text-sm font-semibold text-red-900 dark:text-red-200">
        {title}
      </h3>
      <p className="mt-1 max-w-md text-xs text-red-700 dark:text-red-300">{message}</p>
      {onRetry && (
        <div className="mt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRetry}
            icon={<RefreshCw className="h-3.5 w-3.5" />}
          >
            Retry Request
          </Button>
        </div>
      )}
    </div>
  );
};

