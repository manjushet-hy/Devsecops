/**
 * Skeleton Loader Component
 * Accessible loading indicator rendered while asynchronous data or mock delays are active.
 * Uses role="status" and aria-busy="true" for screen reader compliance.
 */

import React from 'react';

interface SkeletonProps {
  className?: string;
  count?: number;
}

export const SkeletonLoader: React.FC<SkeletonProps> = ({ className = 'h-4 w-full', count = 1 }) => {
  return (
    <div
      role="status"
      aria-label="Loading content"
      aria-busy="true"
      className="space-y-2.5 animate-pulse"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className={`rounded-md bg-slate-200/80 dark:bg-slate-800 ${className}`}
        />
      ))}
      <span className="sr-only">Loading content, please wait...</span>
    </div>
  );
};

