/**
 * Remediation Guidance & Root Cause Analysis for Pipeline Runs
 * Specific, actionable developer advice explaining which gate stopped each failed run,
 * why the gate enforced a halt, and step-by-step instructions to avoid it next time.
 */

import { RunRemediationAdvice } from '../types';

export const RUN_REMEDIATION_ADVICE: Record<number, RunRemediationAdvice> = {
  41: {
    runId: 41,
    tool: 'Trivy',
    category: 'Container CVE Scanning',
    stageName: 'Docker build + Trivy',
    gateRule: 'Zero CRITICAL severity CVEs allowed in OS packages or application dependencies (CVSS >= 9.0).',
    rootCause: 'Critical vulnerability CVE-2021-44228 (Log4Shell) was detected in log4j-core 2.14.1 within the container image.',
    securityImpact:
      'Log4Shell allows unauthenticated remote code execution (RCE) via JNDI lookup injection. Halting at Trivy prevents a remotely exploitable container image from ever being pushed to Amazon ECR or deployed to the Kubernetes cluster.',
    howToAvoid: [
      'Upgrade log4j-core to version 2.17.1 or higher in your dependency manifest (pom.xml or build.gradle).',
      'Pin base container images to minimal distroless or Alpine distributions with regular security patch cycles.',
      'Run `trivy image <image-tag>` locally before pushing code or opening a pull request to catch CVEs in local development.',
    ],
    vivaInsight:
      'Fail-secure gate design: Only CRITICAL CVEs (CVSS 9.0+) break the build immediately. Medium and Low vulnerabilities are logged to the backlog, avoiding pipeline fatigue while maintaining an uncompromised production perimeter.',
  },
  40: {
    runId: 40,
    tool: 'SonarCloud',
    category: 'Static Application Security Testing (SAST)',
    stageName: 'SonarCloud + Checkov',
    gateRule: 'Quality gate must pass: zero blocker/critical bugs, zero security hotspots unreviewed, and code smells under threshold.',
    rootCause: 'Static analysis flagged an unparameterized SQL query concatenating user input directly into a database command in authentication service.',
    securityImpact:
      'SQL injection permits malicious users to bypass authentication, exfiltrate sensitive database records, or corrupt tables. Stopping at the SAST gate prevented vulnerable source code from being built into a container.',
    howToAvoid: [
      'Replace dynamic SQL string concatenation with parameterized prepared statements or an ORM query builder.',
      'Sanitize and validate all incoming request parameters against a strict schema (e.g., Pydantic or Joi).',
      'Execute `mvn sonar:sonar` or run SonarLint inside your IDE to catch security hotspots prior to git commit.',
    ],
    vivaInsight:
      'Shift-left security: Code flaws are detected within 65 seconds during static analysis. Remediation at this stage is 10x to 100x cheaper than discovering vulnerabilities during penetration testing or post-incident response.',
  },
  39: {
    runId: 39,
    tool: 'Gitleaks',
    category: 'Secret Detection',
    stageName: 'Gitleaks',
    gateRule: 'Exit 1 if any high-entropy secret, private key, or cloud token is detected in the git diff.',
    rootCause: 'High-entropy AWS Secret Access Key (AKIA...) was found hardcoded in `config/aws-config.py`.',
    securityImpact:
      'Hardcoded cloud credentials in version control can be scraped by automated bots within seconds of push, leading to unauthorized AWS resource provisioning, data breaches, and massive cloud bills. Gitleaks stopped the pipeline in 12s before Docker build.',
    howToAvoid: [
      'Immediately rotate and revoke the exposed AWS credential in IAM to prevent unauthorized use.',
      'Purge the credential from git commit history using `git-filter-repo` or BFG Repo-Cleaner before force-pushing.',
      'Store all secrets in AWS Secrets Manager or use IAM Roles for Service Accounts (IRSA); load them into containers at runtime as environment variables.',
      'Install pre-commit hooks locally (`gitleaks protect --staged`) to block secret commits on developer workstations.',
    ],
    vivaInsight:
      'Fastest security gate: Gitleaks executes in only 12 seconds. Catching leaked secrets before heavy container builds saves expensive CI/CD compute minutes and stops leaked tokens from entering container build cache layers.',
  },
};

