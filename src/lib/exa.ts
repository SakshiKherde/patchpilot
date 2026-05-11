import Exa from 'exa-js'
import type { MigrationRequest, SourceEvidence, SourceType } from '@/types'

type SearchIntent =
  | 'official-docs'
  | 'changelog'
  | 'migration-guide'
  | 'github-examples'
  | 'deprecation-notice'

interface SearchSpec {
  intent: SearchIntent
  query: string
  numResults: number
  highlightQuery: string
  includeDomains?: string[]
  startPublishedDate?: string
}

function buildSearchSpecs(req: MigrationRequest): SearchSpec[] {
  const { currentLibrary: cur, targetLibrary: tgt, task } = req

  return [
    {
      intent: 'official-docs',
      query: `${tgt} official documentation API reference guide`,
      numResults: 4,
      highlightQuery: `${tgt} API usage`,
    },
    {
      intent: 'changelog',
      query: `${cur} changelog breaking changes migration upgrade`,
      numResults: 3,
      highlightQuery: 'breaking change deprecated removed',
      startPublishedDate: '2023-01-01',
    },
    {
      intent: 'migration-guide',
      query: `migrate from ${cur} to ${tgt} step by step guide`,
      numResults: 3,
      highlightQuery: 'migration steps upgrade path',
      startPublishedDate: '2023-01-01',
    },
    {
      intent: 'github-examples',
      query: `${tgt} ${task} code example implementation`,
      numResults: 4,
      highlightQuery: task,
      includeDomains: ['github.com'],
      startPublishedDate: '2024-01-01',
    },
    {
      intent: 'deprecation-notice',
      query: `${cur} deprecated removed API ${tgt.split(' ')[0]}`,
      numResults: 3,
      highlightQuery: 'deprecated removed no longer supported',
    },
  ]
}

function inferSourceType(url: string, title: string): SourceType {
  const u = url.toLowerCase()
  const t = (title || '').toLowerCase()

  if (u.includes('github.com') && (u.includes('/issues/') || u.includes('/discussions/'))) {
    return 'maintainer-issue'
  }
  if (u.includes('github.com')) return 'github-repo'
  if (t.includes('changelog') || t.includes('release') || u.includes('releases/tag') || u.includes('changelog')) {
    return 'changelog'
  }
  if (u.includes('stackoverflow.com')) return 'stackoverflow'
  if (
    u.includes('docs.') ||
    u.includes('/docs/') ||
    u.includes('documentation') ||
    u.includes('platform.') ||
    u.includes('.dev/docs') ||
    u.includes('developer.')
  ) {
    return 'official-docs'
  }
  return 'community'
}

const CREDIBILITY: Record<SourceType, number> = {
  'official-docs': 0.95,
  changelog: 0.92,
  'github-repo': 0.85,
  'maintainer-issue': 0.78,
  example: 0.65,
  community: 0.45,
  stackoverflow: 0.40,
}

function whatItProves(intent: SearchIntent, req: MigrationRequest): string {
  switch (intent) {
    case 'official-docs': return `Official API documentation for ${req.targetLibrary}`
    case 'changelog': return `Breaking changes between ${req.currentLibrary} and ${req.targetLibrary}`
    case 'migration-guide': return `Recommended migration path and steps`
    case 'github-examples': return `Real-world implementation examples from GitHub`
    case 'deprecation-notice': return `Confirmed deprecations and removed APIs`
  }
}

export async function runExaSearches(req: MigrationRequest): Promise<SourceEvidence[]> {
  const apiKey = process.env.EXA_API_KEY
  if (!apiKey) throw new Error('EXA_API_KEY not set')

  const exa = new Exa(apiKey)
  const specs = buildSearchSpecs(req)

  const searches = specs.map(async (spec, specIdx) => {
    try {
      const res = await exa.searchAndContents(spec.query, {
        numResults: spec.numResults,
        type: 'neural' as const,
        text: true,
        highlights: {
          numSentences: 3,
          highlightsPerUrl: 3,
          query: spec.highlightQuery,
        },
        ...(spec.includeDomains ? { includeDomains: spec.includeDomains } : {}),
        ...(spec.startPublishedDate ? { startPublishedDate: spec.startPublishedDate } : {}),
        ...(req.preferredDomains?.length && !spec.includeDomains
          ? { includeDomains: req.preferredDomains }
          : {}),
      })

      return res.results.map((r, idx): SourceEvidence => {
        const sourceType = inferSourceType(r.url, r.title || '')
        const credibilityScore = CREDIBILITY[sourceType]
        let domain = ''
        try { domain = new URL(r.url).hostname.replace('www.', '') } catch { /* noop */ }

        return {
          id: `${spec.intent}-${specIdx}-${idx}`,
          title: r.title || 'Untitled',
          url: r.url,
          sourceType,
          date: r.publishedDate ?? undefined,
          excerpt: (r.text ?? '').slice(0, 600),
          highlights: r.highlights ?? [],
          relevanceScore: r.score ?? 0.7,
          credibilityScore,
          whatItProves: whatItProves(spec.intent, req),
          domain,
        }
      })
    } catch (err) {
      console.error(`Exa search failed [${spec.intent}]:`, err)
      return []
    }
  })

  const nested = await Promise.all(searches)
  const all = nested.flat()

  // Deduplicate by URL, keep highest credibility
  const seen = new Map<string, SourceEvidence>()
  for (const s of all) {
    const existing = seen.get(s.url)
    if (!existing || s.credibilityScore > existing.credibilityScore) {
      seen.set(s.url, s)
    }
  }

  return Array.from(seen.values()).sort((a, b) => b.credibilityScore - a.credibilityScore)
}
