/**
 * Mock Artifact Payload Previews for Evidence Inspection Modal
 */

export const MOCK_ARTIFACT_PAYLOADS: Record<string, string> = {
  'EVD-001': JSON.stringify(
    {
      critical: {
        identity: {
          dockerReference: '123456789012.dkr.ecr.us-east-1.amazonaws.com/gaterail',
        },
        image: {
          dockerManifestDigest: 'sha256:a7c92e104f6b8893d5b2447990b795679901123456789abcdef0123456789abc',
        },
        type: 'cosign container image signature',
      },
      optional: {
        Bundle: {
          SignedEntryTimestamp: '2026-11-22T12:00:00Z',
          KmsKeyArn: 'arn:aws:kms:us-east-1:123456789012:key/gaterail-production-signing-key',
          SignerIdentity: 'arn:aws:iam::123456789012:role/GitHubActionsEc2Deployer',
          PipelineRun: 42,
          GitCommit: 'a7c92e1',
          SlsaLevel: 'SLSA_LEVEL_3',
        },
      },
    },
    null,
    2
  ),

  'EVD-002': JSON.stringify(
    {
      $schema: 'https://docs.oasis-open.org/sarif/sarif/v2.1.0/cos02/schemas/sarif-schema-2.1.0.json',
      version: '2.1.0',
      runs: [
        {
          tool: {
            driver: {
              name: 'Trivy',
              version: '0.58.0',
              informationUri: 'https://github.com/aquasecurity/trivy',
              rules: [],
            },
          },
          results: [],
          invocations: [
            {
              executionSuccessful: true,
              endTimeUtc: '2026-11-22T11:58:00Z',
              exitCode: 0,
              arguments: ['image', '--severity', 'CRITICAL', '--exit-code', '1', '--format', 'sarif'],
            },
          ],
        },
      ],
    },
    null,
    2
  ),

  'EVD-003': JSON.stringify(
    {
      check_type: 'terraform',
      results: {
        passed_checks: 28,
        failed_checks: 0,
        skipped_checks: 3,
        parsing_errors: 0,
      },
      summary: {
        passed: 28,
        failed: 0,
        skipped: 3,
        parsing_errors: 0,
        resource_count: 31,
        checkov_version: '3.2.14',
      },
      frameworks: ['terraform', 'kubernetes', 'cloudformation'],
    },
    null,
    2
  ),

  'EVD-004': `<!DOCTYPE html>
<html>
<head><title>OWASP ZAP 2.15.0 Staging Scan Report</title></head>
<body>
  <h1>DAST Scan Report: GateRail Staging API</h1>
  <p><strong>Generated:</strong> 2026-11-22 11:59:00 UTC</p>
  <p><strong>Target:</strong> https://staging.gaterail.internal</p>
  <table border="1">
    <tr><th>Risk Level</th><th>Alert Count</th><th>Status</th></tr>
    <tr><td>High</td><td>0</td><td>PASS</td></tr>
    <tr><td>Medium</td><td>0</td><td>PASS</td></tr>
    <tr><td>Low</td><td>2</td><td>INFORMATIONAL</td></tr>
    <tr><td>Informational</td><td>3</td><td>INFORMATIONAL</td></tr>
  </table>
  <p>Result: All Critical and High gate thresholds satisfied. Pipeline permitted to proceed.</p>
</body>
</html>`,

  'EVD-005': JSON.stringify(
    {
      apiVersion: 'kyverno.io/v1',
      kind: 'AdmissionReviewLog',
      metadata: {
        timestamp: '2026-11-22T12:00:04Z',
        cluster: 'arn:aws:eks:us-east-1:123456789012:cluster/gaterail-prod',
      },
      spec: {
        resource: 'pod/gaterail-frontend-7c8d9-xyz',
        namespace: 'production',
        operation: 'CREATE',
        policiesChecked: [
          'check-image-signature',
          'restrict-image-registries',
          'require-non-root-user',
          'disallow-privileged-containers',
        ],
      },
      status: {
        allowed: true,
        enforceMode: 'Enforce',
        message: 'All 4 ClusterPolicies satisfied. Request admitted by kube-apiserver validating webhook.',
      },
    },
    null,
    2
  ),

  'EVD-006': JSON.stringify(
    {
      gitleaks_version: '8.21.0',
      target: 'repository: master branch (commits: 42)',
      scanned_commits: 42,
      leaks_found: 0,
      rule_violations: [],
      gate_status: 'PASSED',
      timestamp: '2026-11-22T11:55:12Z',
    },
    null,
    2
  ),

  'EVD-007': JSON.stringify(
    {
      projectStatus: {
        status: 'OK',
        conditions: [
          { metricKey: 'new_reliability_rating', comparator: 'GREATER_THAN', periodIndex: 1, errorThreshold: '1', actualValue: '1', status: 'OK' },
          { metricKey: 'new_security_rating', comparator: 'GREATER_THAN', periodIndex: 1, errorThreshold: '1', actualValue: '1', status: 'OK' },
          { metricKey: 'new_security_hotspots_reviewed', comparator: 'LESS_THAN', periodIndex: 1, errorThreshold: '100', actualValue: '100', status: 'OK' },
          { metricKey: 'new_duplicated_lines_density', comparator: 'GREATER_THAN', periodIndex: 1, errorThreshold: '3', actualValue: '0.0', status: 'OK' },
        ],
        periods: [{ index: 1, mode: 'PREVIOUS_VERSION', date: '2026-11-22T11:55:45Z' }],
      },
    },
    null,
    2
  ),
};

