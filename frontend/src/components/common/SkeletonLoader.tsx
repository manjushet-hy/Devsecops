/**
 * Skeleton Loader Component
 * Accessible loading indicator rendered while asynchronous data or mock delays are active.
 * Uses role="status" and aria-busy="true" for screen reader compliance with GateRail styling.
 */

import React from 'react';

export interface SkeletonProps {
  className?: string;
  count?: number;
}

export const SkeletonLoader: React.FC<SkeletonProps> = ({
  className = 'h-4 w-full',
  count = 1,
}) => {
  return (
    <div
      role="status"
      aria-label="Loading content"
      aria-busy="true"
      className="space-y-3"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className={`relative overflow-hidden rounded-xl bg-slate-200/75 dark:bg-slate-800/80 before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.8s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/30 dark:before:via-white/10 before:to-transparent ${className}`}
        />
      ))}
      <span className="sr-only">Loading content, please wait...</span>
    </div>
  );
};

