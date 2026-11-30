"""
Pydantic Domain Models for GateRail DevSecOps Platform
Matches frontend TypeScript types in frontend/src/types/models.ts exactly.
"""

from typing import List, Optional, Union, Literal
from pydantic import BaseModel, Field


class Stage(BaseModel):
    id: int
    name: str
    tool: str
    durationSeconds: int
    category: Literal[
        'Secret Scanning',
        'SAST & IaC',
        'Container CVE',
        'Image Signing',
        'Admission Control',
        'DAST',
    ]
    gateRule: str
    description: str


class Run(BaseModel):
    id: int
    label: str
    name: str
    status: Literal['Passed', 'Failed']
    commitHash: str
    branch: str
    duration: str
    durationSeconds: int
    failedStageIndex: int  # -1 for all passed, 0-5 for failed stage index, -2 for baseline (no gates)
    message: str
    timestamp: str
    triggeredBy: str
    failedAt: Optional[str] = None


class TrackedMetric(BaseModel):
    id: str
    label: str
    tool: str
    before: int
    after: int
    unit: Optional[str] = None
    category: Optional[str] = None


class ToolRemediation(BaseModel):
    tool: str
    category: str
    before: int
    after: int
    eliminated: int
    total: int
    percentage: float
    color: str


class PipelineTimingSummary(BaseModel):
    baselineSeconds: int
    addedSeconds: int
    totalSeconds: int
    formattedBaseline: str
    formattedAdded: str
    formattedTotal: str


class KpiMetricItem(BaseModel):
    id: str
    label: str
    figure: Union[str, int]
    previousFigure: Optional[Union[str, int]] = None
    tool: str
    definition: str
    gradient: Literal['blue', 'emerald', 'cyan', 'orange-red', 'amber']
    changeDirection: Literal['down', 'up', 'neutral']
    changeText: Optional[str] = None
    outcome: Optional[str] = None


class HeadlineSummary(BaseModel):
    totalTracked: int
    totalEliminated: int
    eliminatedPercentage: float
    summaryText: str


class MetricSummary(BaseModel):
    kpis: List[KpiMetricItem]
    timing: PipelineTimingSummary
    trackedMetrics: List[TrackedMetric]
    toolRemediations: List[ToolRemediation]
    stages: List[Stage]
    latestRun: Run
    headline: HeadlineSummary


class Finding(BaseModel):
    id: str
    title: str
    tool: str
    severity: Literal['Critical', 'High', 'Medium', 'Low', 'Info']
    file: Optional[str] = None
    line: Optional[int] = None
    rule: str
    description: str
    fixGuidance: str
    status: Literal['Open', 'Remediated', 'Suppressed']


class PolicyDecision(BaseModel):
    id: str
    timestamp: str
    resource: str
    policyName: str
    decision: Literal['Allowed', 'Blocked']
    reason: str
    enforcedBy: Literal['Kyverno'] = 'Kyverno'


class EvidenceItem(BaseModel):
    id: str
    name: str
    type: str
    tool: str
    runId: int
    timestamp: str
    downloadUrl: str
    size: str
    sha256: Optional[str] = None
    description: Optional[str] = None
    verificationStatus: Optional[str] = "Verified"


class ToolAnalysis(BaseModel):
    tool: str
    stageName: str
    category: str
    gateRule: str
    commonMistake: str
    howToAvoid: str
    totalScans: int
    passRate: float
    avgDurationSeconds: int
    beforeCount: int
    afterCount: int
    criticalResolved: int


class HealthResponse(BaseModel):
    status: str = 'ok'
    service: str = 'gaterail-backend'
    version: str = '1.0.0'
    timestamp: str
    mode: str = 'static sample data'

