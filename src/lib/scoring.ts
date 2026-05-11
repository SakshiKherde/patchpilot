import type {
  SourceEvidence,
  ConfidenceScore,
  ConfidenceBreakdown,
  ConfidenceLabel,
} from '@/types'

function recencyScore(sources: SourceEvidence[]): number {
  const now = Date.now()
  const scored = sources.map(s => {
    if (!s.date) return 0.5
    const ageMs = now - new Date(s.date).getTime()
    const months = ageMs / (1000 * 60 * 60 * 24 * 30)
    if (months < 3) return 1.0
    if (months < 6) return 0.9
    if (months < 12) return 0.75
    if (months < 24) return 0.5
    return 0.25
  })
  return scored.length ? scored.reduce((a, b) => a + b, 0) / scored.length : 0.5
}

export function computeConfidenceScore(sources: SourceEvidence[]): ConfidenceScore {
  const officialSources = sources.filter(
    s => s.sourceType === 'official-docs' || s.sourceType === 'changelog'
  )
  const githubSources = sources.filter(s => s.sourceType === 'github-repo')

  const rawExcerpts = sources.map(s => s.excerpt.toLowerCase())
  const deprecationConfirmed = rawExcerpts.some(
    e => e.includes('deprecated') || e.includes('removed in') || e.includes('no longer supported')
  )
  const newApiDocumented = officialSources.length > 0

  const officialSourcesFound = Math.min(officialSources.length / 3, 1) * 25
  const recency = recencyScore(sources) * 20
  const migrationPathClarity = Math.min(sources.length / 5, 1) * 20
  const corroboratingExamples = Math.min(githubSources.length / 2, 1) * 10
  const avgCredibilityScore =
    sources.length > 0
      ? (sources.reduce((sum, s) => sum + s.credibilityScore, 0) / sources.length) * 10
      : 5
  const ambiguityPenalty = sources.length < 3 ? -10 : 0

  const breakdown: ConfidenceBreakdown = {
    officialSourcesFound,
    recencyScore: recency,
    migrationPathClarity,
    deprecationConfirmed,
    newApiDocumented,
    corroboratingExamples,
    avgCredibilityScore,
    ambiguityPenalty,
  }

  const bonuses = (deprecationConfirmed ? 10 : 0) + (newApiDocumented ? 5 : 0)

  const overall = Math.min(
    100,
    Math.max(
      0,
      Math.round(
        officialSourcesFound +
          recency +
          migrationPathClarity +
          corroboratingExamples +
          avgCredibilityScore +
          ambiguityPenalty +
          bonuses
      )
    )
  )

  let label: ConfidenceLabel
  if (overall >= 85) label = 'very-high'
  else if (overall >= 70) label = 'high'
  else if (overall >= 50) label = 'medium'
  else if (overall >= 30) label = 'low'
  else label = 'very-low'

  const explanation = buildExplanation(breakdown, sources.length)

  return { overall, breakdown, label, explanation }
}

function buildExplanation(b: ConfidenceBreakdown, totalSources: number): string {
  const parts: string[] = []
  if (b.deprecationConfirmed) parts.push('deprecation confirmed in official sources')
  if (b.newApiDocumented) parts.push('new API documented officially')
  if (b.officialSourcesFound > 15) parts.push('multiple official sources found')
  if (b.recencyScore > 15) parts.push('evidence is recent (< 6 months)')
  if (totalSources < 3) parts.push('limited sources — verify manually')
  if (b.ambiguityPenalty < 0) parts.push('fewer than 3 sources found')
  return parts.length ? parts.join(' · ') : `Based on ${totalSources} sources`
}
