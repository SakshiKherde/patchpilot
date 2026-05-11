// ─── Source & Evidence ─────────────────────────────────────────────────────

export type SourceType =
  | 'official-docs'
  | 'github-repo'
  | 'changelog'
  | 'maintainer-issue'
  | 'example'
  | 'community'
  | 'stackoverflow'

export const SOURCE_CREDIBILITY: Record<SourceType, number> = {
  'official-docs': 0.95,
  'changelog': 0.92,
  'github-repo': 0.85,
  'maintainer-issue': 0.78,
  'example': 0.65,
  'community': 0.45,
  'stackoverflow': 0.40,
}

export const SOURCE_LABEL: Record<SourceType, string> = {
  'official-docs': 'Official Docs',
  'changelog': 'Changelog',
  'github-repo': 'GitHub',
  'maintainer-issue': 'Issue / Discussion',
  'example': 'Code Example',
  'community': 'Community',
  'stackoverflow': 'Stack Overflow',
}

export interface SourceEvidence {
  id: string
  title: string
  url: string
  sourceType: SourceType
  date?: string
  excerpt: string
  highlights?: string[]
  relevanceScore: number  // 0–1
  credibilityScore: number  // 0–1
  whatItProves: string
  domain?: string
}

// ─── API Differences ────────────────────────────────────────────────────────

export type DiffSeverity = 'breaking' | 'deprecated' | 'changed' | 'enhancement'

export const SEVERITY_LABEL: Record<DiffSeverity, string> = {
  breaking: 'Breaking',
  deprecated: 'Deprecated',
  changed: 'Changed',
  enhancement: 'Enhancement',
}

export interface APIDifference {
  id: string
  oldPattern: string
  newPattern: string
  reasonForChange: string
  severity: DiffSeverity
  evidenceUrls: string[]
}

// ─── Migration Steps ─────────────────────────────────────────────────────────

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical'

export interface CodeChange {
  before: string
  after: string
  language: string
  explanation: string
}

export interface MigrationStep {
  stepNumber: number
  stepTitle: string
  explanation: string
  codeChange?: CodeChange
  evidence: SourceEvidence[]
  riskLevel: RiskLevel
}

// ─── Code Patch ──────────────────────────────────────────────────────────────

export interface CodePatch {
  originalCode: string
  patchedCode: string
  language: string
  patchSummary: string
  linesChanged: number
  additions: number
  deletions: number
}

// ─── Risk Assessment ─────────────────────────────────────────────────────────

export type RiskType =
  | 'breaking-change'
  | 'deprecated-method'
  | 'auth-config'
  | 'streaming-behavior'
  | 'runtime-constraint'
  | 'version-mismatch'
  | 'missing-error-handling'
  | 'unverified-pattern'

export interface Risk {
  type: RiskType | string
  severity: RiskLevel
  description: string
  mitigation: string
}

export interface RiskAssessment {
  overallRisk: RiskLevel
  risks: Risk[]
  summary: string
}

// ─── Confidence Score ────────────────────────────────────────────────────────

export type ConfidenceLabel = 'very-low' | 'low' | 'medium' | 'high' | 'very-high'

export interface ConfidenceBreakdown {
  officialSourcesFound: number   // 0–25 pts
  recencyScore: number           // 0–20 pts
  migrationPathClarity: number   // 0–20 pts
  deprecationConfirmed: boolean  // +10 pts
  newApiDocumented: boolean      // +5 pts
  corroboratingExamples: number  // 0–10 pts
  avgCredibilityScore: number    // 0–10 pts
  ambiguityPenalty: number       // 0 or -10 pts
}

export interface ConfidenceScore {
  overall: number  // 0–100
  breakdown: ConfidenceBreakdown
  label: ConfidenceLabel
  explanation: string
}

// ─── Verification Report ─────────────────────────────────────────────────────

export type Verdict =
  | 'migration-required'
  | 'migration-recommended'
  | 'already-current'
  | 'unclear'

export type MigrationComplexity = 'simple' | 'moderate' | 'complex'

export interface VerificationReport {
  summary: string
  verdict: Verdict
  apiChangeSummary: string
  deprecations: string[]
  newFeatures: string[]
  breakingChanges: string[]
  migrationComplexity: MigrationComplexity
}

// ─── Migration Request & Result ───────────────────────────────────────────────

export interface MigrationRequest {
  existingCode: string
  currentLibrary: string
  targetLibrary: string
  task: string
  preferredDomains?: string[]
}

export interface MigrationResult {
  request: MigrationRequest
  verdict: VerificationReport
  sources: SourceEvidence[]
  differences: APIDifference[]
  steps: MigrationStep[]
  patch: CodePatch
  risks: RiskAssessment
  confidence: ConfidenceScore
  generatedAt: string
  processingTime: number
  isMock?: boolean
}

// ─── Agent Streaming ──────────────────────────────────────────────────────────

export type AgentStepStatus = 'pending' | 'running' | 'complete' | 'error'

export interface AgentStep {
  id: string
  label: string
  detail: string
  status: AgentStepStatus
  timestamp?: number
}

export type StreamEventType = 'step' | 'result' | 'error'

export interface StreamEvent {
  type: StreamEventType
  stepId?: string
  stepStatus?: AgentStepStatus
  message?: string
  data?: MigrationResult
  error?: string
}
