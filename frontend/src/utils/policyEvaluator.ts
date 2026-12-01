/**
 * Kyverno Policy Evaluator (Milestone M6)
 * Pure functional admission controller simulator replicating Kubernetes AdmissionReview evaluations.
 * Evaluates pod specifications against 4 standard Kyverno cluster policies:
 * 1. check-image-signature (Cosign cryptographic provenance)
 * 2. restrict-image-registries (Amazon ECR whitelist enforcement)
 * 3. require-non-root-user (Container UID >= 10000 & runAsNonRoot: true)
 * 4. disallow-privileged-containers (securityContext.privileged: false & allowPrivilegeEscalation: false)
 */

export interface PodSimulationSpec {
  imageRegistry: string;
  imageName: string;
  imageTag: string;
  isCosignSigned: boolean;
  runAsUser: number;
  runAsNonRoot: boolean;
  privileged: boolean;
  readOnlyRootFilesystem: boolean;
  allowPrivilegeEscalation: boolean;
}

export interface PolicyEvaluationRuleResult {
  policyName: string;
  category: string;
  passed: boolean;
  message: string;
}

export interface AdmissionDecisionResult {
  decision: 'Allowed' | 'Blocked';
  status: 'ADMITTED' | 'REJECTED';
  reasons: string[];
  primaryReason: string;
  evaluatedPolicies: PolicyEvaluationRuleResult[];
  timestamp: string;
}

export const APPROVED_REGISTRY_SUFFIX = '.amazonaws.com';

export const DEFAULT_POD_SPEC: PodSimulationSpec = {
  imageRegistry: '123456789012.dkr.ecr.us-east-1.amazonaws.com',
  imageName: 'gaterail',
  imageTag: 'a7c92e1',
  isCosignSigned: true,
  runAsUser: 10001,
  runAsNonRoot: true,
  privileged: false,
  readOnlyRootFilesystem: true,
  allowPrivilegeEscalation: false,
};

/**
 * Pure evaluation function checking PodSimulationSpec against Kyverno ClusterPolicies.
 */
export function evaluateAdmissionPolicy(spec: PodSimulationSpec): AdmissionDecisionResult {
  const evaluatedPolicies: PolicyEvaluationRuleResult[] = [];
  const reasons: string[] = [];

  // Policy 1: check-image-signature
  if (spec.isCosignSigned) {
    evaluatedPolicies.push({
      policyName: 'check-image-signature',
      category: 'Supply Chain Integrity',
      passed: true,
      message: 'Valid cryptographic Cosign keyless signature verified via GitHub OIDC and Rekor.',
    });
  } else {
    const msg = 'Blocked deployment: no valid cryptographic Cosign signature found for release image.';
    evaluatedPolicies.push({
      policyName: 'check-image-signature',
      category: 'Supply Chain Integrity',
      passed: false,
      message: msg,
    });
    reasons.push(msg);
  }

  // Policy 2: restrict-image-registries
  const normalizedRegistry = spec.imageRegistry.trim().toLowerCase();
  const isApprovedRegistry =
    normalizedRegistry.endsWith(APPROVED_REGISTRY_SUFFIX) ||
    normalizedRegistry.includes('dkr.ecr.');

  if (isApprovedRegistry) {
    evaluatedPolicies.push({
      policyName: 'restrict-image-registries',
      category: 'Registry Whitelisting',
      passed: true,
      message: `Image registry '${spec.imageRegistry}' matches approved whitelist (*.dkr.ecr.*.amazonaws.com).`,
    });
  } else {
    const msg = `Blocked deployment: image registry '${spec.imageRegistry}' is not in approved registry whitelist (*.dkr.ecr.*.amazonaws.com).`;
    evaluatedPolicies.push({
      policyName: 'restrict-image-registries',
      category: 'Registry Whitelisting',
      passed: false,
      message: msg,
    });
    reasons.push(msg);
  }

  // Policy 3: require-non-root-user
  const isNonRoot = spec.runAsUser >= 10000 && spec.runAsNonRoot === true;
  if (isNonRoot) {
    evaluatedPolicies.push({
      policyName: 'require-non-root-user',
      category: 'Least Privilege',
      passed: true,
      message: `Container configured with unprivileged UID ${spec.runAsUser} and runAsNonRoot: true.`,
    });
  } else {
    const msg = `Blocked deployment: container runAsUser is ${spec.runAsUser}. Policy requires UID >= 10000 and runAsNonRoot: true.`;
    evaluatedPolicies.push({
      policyName: 'require-non-root-user',
      category: 'Least Privilege',
      passed: false,
      message: msg,
    });
    reasons.push(msg);
  }

  // Policy 4: disallow-privileged-containers
  const isUnprivileged = !spec.privileged && !spec.allowPrivilegeEscalation;
  if (isUnprivileged) {
    evaluatedPolicies.push({
      policyName: 'disallow-privileged-containers',
      category: 'Container Isolation',
      passed: true,
      message: 'Container enforces unprivileged execution and disables privilege escalation.',
    });
  } else {
    const detail = spec.privileged
      ? 'requesting securityContext.privileged: true'
      : 'setting allowPrivilegeEscalation: true';
    const msg = `Blocked deployment: container violates policy by ${detail}.`;
    evaluatedPolicies.push({
      policyName: 'disallow-privileged-containers',
      category: 'Container Isolation',
      passed: false,
      message: msg,
    });
    reasons.push(msg);
  }

  const isAllowed = reasons.length === 0;

  return {
    decision: isAllowed ? 'Allowed' : 'Blocked',
    status: isAllowed ? 'ADMITTED' : 'REJECTED',
    reasons,
    primaryReason: isAllowed
      ? 'All Kyverno admission policies passed. Workload admitted to the cluster.'
      : reasons[0],
    evaluatedPolicies,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Generates valid Kubernetes Pod manifest YAML matching simulator inputs.
 */
export function generatePodManifestYaml(spec: PodSimulationSpec): string {
  const fullImage = `${spec.imageRegistry}/${spec.imageName}:${spec.imageTag}`;
  return `apiVersion: v1
kind: Pod
metadata:
  name: gaterail-workload
  namespace: production
  labels:
    app.kubernetes.io/name: gaterail
    app.kubernetes.io/instance: release-${spec.imageTag}
spec:
  securityContext:
    runAsNonRoot: ${spec.runAsNonRoot}
    runAsUser: ${spec.runAsUser}
  containers:
    - name: application
      image: "${fullImage}"
      securityContext:
        privileged: ${spec.privileged}
        allowPrivilegeEscalation: ${spec.allowPrivilegeEscalation}
        readOnlyRootFilesystem: ${spec.readOnlyRootFilesystem}
      ports:
        - containerPort: 8080
          name: http
`;
}

