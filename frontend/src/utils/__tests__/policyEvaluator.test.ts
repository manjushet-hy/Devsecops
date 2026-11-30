/**
 * Kyverno Policy Evaluator Unit Tests (Milestone M6)
 * Asserts the correctness of pure evaluation logic across all 4 admission policies:
 * 1. check-image-signature
 * 2. restrict-image-registries
 * 3. require-non-root-user
 * 4. disallow-privileged-containers
 */

import { describe, it, expect } from 'vitest';
import {
  evaluateAdmissionPolicy,
  generatePodManifestYaml,
  DEFAULT_POD_SPEC,
  PodSimulationSpec,
} from '../policyEvaluator';

describe('Kyverno Policy Evaluator (Pure Function)', () => {
  it('admits a fully compliant production release pod spec', () => {
    const result = evaluateAdmissionPolicy(DEFAULT_POD_SPEC);

    expect(result.decision).toBe('Allowed');
    expect(result.status).toBe('ADMITTED');
    expect(result.reasons).toHaveLength(0);
    expect(result.primaryReason).toContain('All Kyverno admission policies passed');
    expect(result.evaluatedPolicies).toHaveLength(4);
    expect(result.evaluatedPolicies.every((p) => p.passed)).toBe(true);
  });

  it('rejects an unsigned image when Cosign signature is absent', () => {
    const unsignedSpec: PodSimulationSpec = {
      ...DEFAULT_POD_SPEC,
      isCosignSigned: false,
    };

    const result = evaluateAdmissionPolicy(unsignedSpec);

    expect(result.decision).toBe('Blocked');
    expect(result.status).toBe('REJECTED');
    expect(result.reasons).toContain(
      'Blocked deployment: no valid cryptographic Cosign signature found for release image.'
    );

    const sigPolicy = result.evaluatedPolicies.find((p) => p.policyName === 'check-image-signature');
    expect(sigPolicy?.passed).toBe(false);
  });

  it('rejects an unapproved public registry (e.g. docker.io)', () => {
    const unapprovedRegistrySpec: PodSimulationSpec = {
      ...DEFAULT_POD_SPEC,
      imageRegistry: 'docker.io/library/nginx',
    };

    const result = evaluateAdmissionPolicy(unapprovedRegistrySpec);

    expect(result.decision).toBe('Blocked');
    expect(result.status).toBe('REJECTED');
    expect(result.reasons[0]).toContain('is not in approved registry whitelist');

    const regPolicy = result.evaluatedPolicies.find((p) => p.policyName === 'restrict-image-registries');
    expect(regPolicy?.passed).toBe(false);
  });

  it('rejects root container execution (UID 0 and runAsNonRoot: false)', () => {
    const rootSpec: PodSimulationSpec = {
      ...DEFAULT_POD_SPEC,
      runAsUser: 0,
      runAsNonRoot: false,
    };

    const result = evaluateAdmissionPolicy(rootSpec);

    expect(result.decision).toBe('Blocked');
    expect(result.status).toBe('REJECTED');
    expect(result.reasons[0]).toContain('Policy requires UID >= 10000 and runAsNonRoot: true');

    const userPolicy = result.evaluatedPolicies.find((p) => p.policyName === 'require-non-root-user');
    expect(userPolicy?.passed).toBe(false);
  });

  it('rejects privileged container execution in pod spec', () => {
    const privilegedSpec: PodSimulationSpec = {
      ...DEFAULT_POD_SPEC,
      privileged: true,
    };

    const result = evaluateAdmissionPolicy(privilegedSpec);

    expect(result.decision).toBe('Blocked');
    expect(result.status).toBe('REJECTED');
    expect(result.reasons[0]).toContain('violates policy by requesting securityContext.privileged: true');

    const privPolicy = result.evaluatedPolicies.find((p) => p.policyName === 'disallow-privileged-containers');
    expect(privPolicy?.passed).toBe(false);
  });

  it('rejects allowPrivilegeEscalation: true', () => {
    const escalationSpec: PodSimulationSpec = {
      ...DEFAULT_POD_SPEC,
      allowPrivilegeEscalation: true,
    };

    const result = evaluateAdmissionPolicy(escalationSpec);

    expect(result.decision).toBe('Blocked');
    expect(result.status).toBe('REJECTED');
    expect(result.reasons[0]).toContain('violates policy by setting allowPrivilegeEscalation: true');
  });

  it('captures multiple simultaneous policy violations', () => {
    const maliciousSpec: PodSimulationSpec = {
      ...DEFAULT_POD_SPEC,
      isCosignSigned: false,
      imageRegistry: 'docker.io/unverified',
      runAsUser: 0,
      runAsNonRoot: false,
      privileged: true,
    };

    const result = evaluateAdmissionPolicy(maliciousSpec);

    expect(result.decision).toBe('Blocked');
    expect(result.status).toBe('REJECTED');
    expect(result.reasons).toHaveLength(4);
    expect(result.evaluatedPolicies.every((p) => !p.passed)).toBe(true);
  });

  it('generates valid Kubernetes Pod manifest YAML', () => {
    const yaml = generatePodManifestYaml(DEFAULT_POD_SPEC);

    expect(yaml).toContain('apiVersion: v1');
    expect(yaml).toContain('kind: Pod');
    expect(yaml).toContain('123456789012.dkr.ecr.us-east-1.amazonaws.com/gaterail:a7c92e1');
    expect(yaml).toContain('runAsUser: 10001');
    expect(yaml).toContain('runAsNonRoot: true');
    expect(yaml).toContain('privileged: false');
  });
});

