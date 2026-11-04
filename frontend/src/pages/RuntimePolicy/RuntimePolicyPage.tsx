/**
 * Runtime Policy Page Placeholder
 * Will provide the Kyverno admission log and interactive admission simulator
 * (image signature, registry, container user) evaluated via pure function in Milestone M6.
 */

import React from 'react';
import { Card } from '../../components/common/Card';

export const RuntimePolicyPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Kyverno Runtime Policy Enforcement
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Kubernetes admission controller evaluation rejecting unsigned images, root containers, and unapproved registries.
        </p>
      </header>

      <Card title="Admission Decision Engine & Simulator" subtitle="Milestone M6 Target">
        <p className="text-xs text-slate-600 dark:text-slate-300">
          Live cluster admission log and interactive simulator with Cosign signature verification,
          Amazon ECR registry whitelist, and non-root execution checks will activate in Milestone M6.
        </p>
      </Card>
    </div>
  );
};
