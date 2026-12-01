/**
 * PolicySimulator Component (Milestone M6)
 * Interactive Kubernetes admission control simulator powered by pure evaluation logic.
 * Enables examiners and developers to test pod security specifications against Kyverno policies in real-time.
 */

import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  XCircle,
  FileCode,
  Layers,
} from 'lucide-react';
import {
  PodSimulationSpec,
  DEFAULT_POD_SPEC,
  evaluateAdmissionPolicy,
  generatePodManifestYaml,
} from '../../../utils/policyEvaluator';

interface PresetScenario {
  id: string;
  name: string;
  badge: 'Allowed' | 'Blocked';
  description: string;
  spec: PodSimulationSpec;
}

const PRESET_SCENARIOS: PresetScenario[] = [
  {
    id: 'valid-prod',
    name: 'Hardened Release',
    badge: 'Allowed',
    description: 'Signed ECR image, non-root user (UID 10001), unprivileged, read-only rootfs.',
    spec: DEFAULT_POD_SPEC,
  },
  {
    id: 'unsigned-attack',
    name: 'Unsigned Image',
    badge: 'Blocked',
    description: 'ECR image lacking valid cryptographic Cosign signature.',
    spec: {
      ...DEFAULT_POD_SPEC,
      isCosignSigned: false,
    },
  },
  {
    id: 'unapproved-registry',
    name: 'Public Docker Hub',
    badge: 'Blocked',
    description: 'Image pulling from docker.io instead of approved ECR registry.',
    spec: {
      ...DEFAULT_POD_SPEC,
      imageRegistry: 'docker.io/library/nginx',
      imageName: 'nginx',
      imageTag: 'latest',
    },
  },
  {
    id: 'root-user',
    name: 'Root Container (UID 0)',
    badge: 'Blocked',
    description: 'Container requesting execution as root user (UID 0).',
    spec: {
      ...DEFAULT_POD_SPEC,
      runAsUser: 0,
      runAsNonRoot: false,
    },
  },
  {
    id: 'privileged-pod',
    name: 'Privileged Pod',
    badge: 'Blocked',
    description: 'Pod requesting full host kernel capabilities via securityContext.privileged: true.',
    spec: {
      ...DEFAULT_POD_SPEC,
      privileged: true,
      allowPrivilegeEscalation: true,
    },
  },
];

export const PolicySimulator: React.FC = () => {
  const [spec, setSpec] = useState<PodSimulationSpec>(DEFAULT_POD_SPEC);
  const [showYaml, setShowYaml] = useState(false);

  // Pure functional policy evaluation
  const evaluation = useMemo(() => evaluateAdmissionPolicy(spec), [spec]);

  // Pod manifest YAML
  const manifestYaml = useMemo(() => generatePodManifestYaml(spec), [spec]);

  const handleApplyPreset = (preset: PresetScenario) => {
    setSpec(preset.spec);
  };

  const handleReset = () => {
    setSpec(DEFAULT_POD_SPEC);
  };

  return (
    <section
      data-testid="kyverno-policy-simulator"
      aria-label="Interactive Kyverno Admission Simulator"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm dark:border-slate-800/80 dark:bg-[#111A2E] space-y-6"
    >
      {/* Simulator Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md border border-purple-200 bg-purple-50 px-2 py-0.5 text-xs font-bold text-purple-700 dark:border-purple-900 dark:bg-purple-950 dark:text-purple-300">
              Interactive Policy-as-Code Engine
            </span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Kubernetes AdmissionReview Webhook
            </span>
          </div>
          <h2 className="mt-1 text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            Kyverno Admission Decision Simulator
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Adjust pod attributes or select attack presets to observe real-time admission decisions.
          </p>
        </div>

        <button
          type="button"
          data-testid="reset-simulator-btn"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 transition-colors self-start sm:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset to Hardened Default</span>
        </button>
      </div>

      {/* Preset Scenarios Buttons */}
      <div className="space-y-2">
        <span className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Preset Security Scenarios
        </span>
        <div className="flex flex-wrap gap-2">
          {PRESET_SCENARIOS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              data-testid={`preset-btn-${preset.id}`}
              onClick={() => handleApplyPreset(preset)}
              className="group flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 text-xs font-semibold text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700 transition-all"
            >
              <Sparkles className="h-3.5 w-3.5 text-purple-500" aria-hidden="true" />
              <span>{preset.name}</span>
              <span
                className={`rounded px-1.5 py-0.2 text-[10px] font-bold ${
                  preset.badge === 'Allowed'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                }`}
              >
                {preset.badge}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Controls & Real-Time Decision Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Column (7 Cols) */}
        <div className="lg:col-span-7 space-y-4 rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900/40">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Simulated Pod Security Context & Image
          </h3>

          <div className="space-y-3.5">
            {/* Image Registry */}
            <div>
              <label
                htmlFor="sim-registry"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Container Image Registry
              </label>
              <select
                id="sim-registry"
                data-testid="sim-registry-select"
                value={spec.imageRegistry}
                onChange={(e) => setSpec({ ...spec, imageRegistry: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="123456789012.dkr.ecr.us-east-1.amazonaws.com">
                  123456789012.dkr.ecr.us-east-1.amazonaws.com (Approved ECR)
                </option>
                <option value="docker.io/library/nginx">
                  docker.io/library/nginx (Unapproved Docker Hub)
                </option>
                <option value="quay.io/unverified/app">
                  quay.io/unverified/app (Unapproved Public Registry)
                </option>
              </select>
            </div>

            {/* Cosign Signature Toggle */}
            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800">
              <div>
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block">
                  Cryptographic Cosign Signature
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Signed via Keyless GitHub OIDC (Sigstore Cosign)
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={spec.isCosignSigned}
                aria-label="Toggle cryptographic Cosign signature"
                data-testid="toggle-cosign-signature-btn"
                onClick={() => setSpec({ ...spec, isCosignSigned: !spec.isCosignSigned })}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  spec.isCosignSigned ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    spec.isCosignSigned ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Container User UID */}
            <div>
              <label
                htmlFor="sim-run-as-user"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
              >
                Container User (`runAsUser` UID)
              </label>
              <select
                id="sim-run-as-user"
                data-testid="sim-run-as-user-select"
                value={spec.runAsUser}
                onChange={(e) => {
                  const uid = parseInt(e.target.value, 10);
                  setSpec({
                    ...spec,
                    runAsUser: uid,
                    runAsNonRoot: uid >= 10000,
                  });
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="10001">UID 10001 (Non-root - Least Privilege)</option>
                <option value="1000">UID 1000 (Non-root standard)</option>
                <option value="0">UID 0 (Root User - High Risk)</option>
              </select>
            </div>

            {/* Boolean Checkboxes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  data-testid="sim-privileged-checkbox"
                  checked={spec.privileged}
                  onChange={(e) => setSpec({ ...spec, privileged: e.target.checked })}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="font-semibold">securityContext.privileged</span>
              </label>

              <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  data-testid="sim-escalation-checkbox"
                  checked={spec.allowPrivilegeEscalation}
                  onChange={(e) => setSpec({ ...spec, allowPrivilegeEscalation: e.target.checked })}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="font-semibold">allowPrivilegeEscalation</span>
              </label>
            </div>
          </div>
        </div>

        {/* Real-Time Admission Decision Column (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-4 rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              AdmissionReview Evaluation Result
            </h3>

            {/* Big Decision Banner */}
            <div
              data-testid="admission-decision-banner"
              className={`rounded-xl border p-4 text-center transition-all ${
                evaluation.decision === 'Allowed'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200'
                  : 'border-red-300 bg-red-50 text-red-900 dark:border-red-800 dark:bg-red-950/60 dark:text-red-200'
              }`}
            >
              <div className="flex items-center justify-center gap-2 mb-1">
                {evaluation.decision === 'Allowed' ? (
                  <ShieldCheck className="h-6 w-6 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                ) : (
                  <ShieldAlert className="h-6 w-6 text-red-600 dark:text-red-400" aria-hidden="true" />
                )}
                <span
                  data-testid="admission-status-text"
                  className="text-lg font-black tracking-wider uppercase"
                >
                  {evaluation.status}
                </span>
              </div>
              <p
                data-testid="admission-primary-reason"
                className="text-xs font-medium mt-1 leading-relaxed"
              >
                {evaluation.primaryReason}
              </p>
            </div>

            {/* 4 Evaluated Policies Checklist */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                ClusterPolicy Rule Checks:
              </span>
              <div className="space-y-1.5">
                {evaluation.evaluatedPolicies.map((p) => (
                  <div
                    key={p.policyName}
                    data-testid={`policy-rule-result-${p.policyName}`}
                    className={`flex items-center justify-between rounded-lg border p-2 text-xs transition-colors ${
                      p.passed
                        ? 'border-emerald-100 bg-emerald-50/40 text-slate-700 dark:border-emerald-950/40 dark:bg-emerald-950/20 dark:text-slate-300'
                        : 'border-red-100 bg-red-50/40 text-red-800 dark:border-red-950/40 dark:bg-red-950/20 dark:text-red-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {p.passed ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-red-500 shrink-0" aria-hidden="true" />
                      )}
                      <span className="font-mono font-medium">{p.policyName}</span>
                    </div>
                    <span
                      className={`text-[10px] font-extrabold uppercase ${
                        p.passed ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-700 dark:text-red-300'
                      }`}
                    >
                      {p.passed ? 'PASS' : 'FAIL'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Toggle YAML Manifest */}
          <button
            type="button"
            data-testid="toggle-yaml-btn"
            onClick={() => setShowYaml(!showYaml)}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 transition-colors"
          >
            <FileCode className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showYaml ? 'Hide Pod YAML Manifest' : 'View Evaluated Pod YAML'}</span>
          </button>
        </div>
      </div>

      {/* Collapsible YAML Manifest Preview */}
      {showYaml && (
        <div
          data-testid="pod-yaml-preview"
          className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs font-mono text-emerald-400 overflow-x-auto shadow-inner"
        >
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              Generated Kubernetes Manifest
            </span>
            <span>namespace: production</span>
          </div>
          <pre>{manifestYaml}</pre>
        </div>
      )}
    </section>
  );
};
