import Anthropic from '@anthropic-ai/sdk'
import type { MigrationRequest, SourceEvidence, MigrationResult } from '@/types'
import { computeConfidenceScore } from './scoring'

const SYSTEM_PROMPT = `You are PatchPilot, an expert code migration agent. You are given:
1. Source code that needs to be updated
2. Retrieved live sources (docs, changelogs, GitHub examples, release notes)

Your job: produce a precise, evidence-backed migration plan and corrected code patch.

Rules:
- Ground every claim in the provided sources
- If evidence is ambiguous, flag it
- Return ONLY valid JSON matching the exact schema provided
- The patchedCode must be a complete, runnable file
- Be specific: name exact methods, types, config keys
`

function buildPrompt(req: MigrationRequest, sources: SourceEvidence[]): string {
  const sourceBlock = sources
    .slice(0, 12)
    .map(
      (s, i) => `
### Source ${i + 1}: ${s.title}
URL: ${s.url}
Type: ${s.sourceType} | Credibility: ${(s.credibilityScore * 100).toFixed(0)}%
Date: ${s.date ?? 'unknown'}
Excerpt: ${s.excerpt}
${s.highlights?.length ? `Key highlights:\n${s.highlights.map(h => `  • ${h}`).join('\n')}` : ''}
`
    )
    .join('')

  return `## Migration Request

**Current Code:**
\`\`\`
${req.existingCode}
\`\`\`

**Current Library:** ${req.currentLibrary}
**Target Library:** ${req.targetLibrary}
**Task:** ${req.task}

## Retrieved Live Sources
${sourceBlock}

---

Return a single JSON object with this exact structure (no markdown fences, just the JSON):

{
  "verdict": {
    "summary": "2–3 sentence summary of what needs to change and why",
    "verdict": "migration-required" | "migration-recommended" | "already-current" | "unclear",
    "apiChangeSummary": "one-line description of what changed",
    "deprecations": ["string", ...],
    "newFeatures": ["string", ...],
    "breakingChanges": ["string", ...],
    "migrationComplexity": "simple" | "moderate" | "complex"
  },
  "differences": [
    {
      "id": "diff-1",
      "oldPattern": "exact old code/API pattern",
      "newPattern": "exact new code/API pattern",
      "reasonForChange": "why this changed",
      "severity": "breaking" | "deprecated" | "changed" | "enhancement",
      "evidenceUrls": ["url1", ...]
    }
  ],
  "steps": [
    {
      "stepNumber": 1,
      "stepTitle": "Concise step title",
      "explanation": "Detailed explanation with evidence references",
      "codeChange": {
        "before": "old code snippet (only the changed part)",
        "after": "new code snippet",
        "language": "typescript",
        "explanation": "what this change does"
      },
      "riskLevel": "low" | "medium" | "high"
    }
  ],
  "patch": {
    "originalCode": ${JSON.stringify(req.existingCode)},
    "patchedCode": "COMPLETE migrated file content as a string",
    "language": "typescript",
    "patchSummary": "Bullet-point summary of all changes made",
    "linesChanged": 0,
    "additions": 0,
    "deletions": 0
  },
  "risks": {
    "overallRisk": "low" | "medium" | "high" | "critical",
    "summary": "Overall risk summary",
    "risks": [
      {
        "type": "breaking-change" | "deprecated-method" | "auth-config" | "streaming-behavior" | "runtime-constraint" | "version-mismatch" | "missing-error-handling" | "unverified-pattern",
        "severity": "low" | "medium" | "high" | "critical",
        "description": "Precise description of the risk",
        "mitigation": "Concrete mitigation steps"
      }
    ]
  }
}
`
}

export async function synthesizeMigration(
  req: MigrationRequest,
  sources: SourceEvidence[]
): Promise<Omit<MigrationResult, 'request' | 'sources' | 'confidence' | 'generatedAt' | 'processingTime'>> {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY not set')

  const client = new Anthropic({ apiKey })

  const message = await client.messages.create({
    model: 'claude-opus-4-7',
    max_tokens: 8192,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: buildPrompt(req, sources) }],
  })

  const raw = message.content[0]
  if (raw.type !== 'text') throw new Error('Unexpected response type from Claude')

  // Strip any accidental markdown fences before parsing
  const jsonText = raw.text.replace(/^```(?:json)?\s*/m, '').replace(/\s*```$/m, '').trim()

  let parsed: ReturnType<typeof JSON.parse>
  try {
    parsed = JSON.parse(jsonText)
  } catch {
    // Try to extract the first {...} block if Claude added surrounding text
    const match = jsonText.match(/\{[\s\S]+\}/)
    if (!match) throw new Error('Could not parse JSON from Claude response')
    parsed = JSON.parse(match[0])
  }

  // Attach top official/changelog sources to each step for evidence display
  const topSources = sources
    .filter(s => s.sourceType === 'official-docs' || s.sourceType === 'changelog')
    .slice(0, 3)

  const steps = (parsed.steps ?? []).map((step: any) => ({
    ...step,
    evidence: topSources,
  }))

  return {
    verdict: parsed.verdict,
    differences: parsed.differences ?? [],
    steps,
    patch: {
      ...parsed.patch,
      originalCode: req.existingCode,
    },
    risks: parsed.risks,
  }
}
