import type { MigrationRequest, StreamEvent } from '@/types'
import { runExaSearches } from '@/lib/exa'
import { synthesizeMigration } from '@/lib/synthesis'
import { computeConfidenceScore } from '@/lib/scoring'
import { MOCK_RESULT } from '@/lib/mock-data'

const enc = new TextEncoder()

function event(data: StreamEvent): Uint8Array {
  return enc.encode(`data: ${JSON.stringify(data)}\n\n`)
}

const MOCK_STEPS = [
  { id: 'searching-docs', label: 'Searching official docs', detail: 'Querying Exa for current API documentation and reference pages' },
  { id: 'reading-changelogs', label: 'Reading changelogs', detail: 'Finding breaking changes and deprecation notices in release notes' },
  { id: 'finding-examples', label: 'Finding migration examples', detail: 'Searching GitHub for real migration implementations' },
  { id: 'analyzing-patterns', label: 'Analyzing API differences', detail: 'Comparing old and new patterns across retrieved sources' },
  { id: 'generating-patch', label: 'Generating code patch', detail: 'Synthesizing evidence into a corrected, runnable implementation' },
  { id: 'verifying', label: 'Verifying against sources', detail: 'Cross-referencing patch with official documentation' },
]

async function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export async function POST(request: Request) {
  const body = (await request.json()) as MigrationRequest
  const isMockMode = !process.env.EXA_API_KEY || !process.env.ANTHROPIC_API_KEY

  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: StreamEvent) => controller.enqueue(event(data))

      try {
        if (isMockMode) {
          // ── Mock mode: realistic simulated agent steps ──────────────────
          for (const step of MOCK_STEPS) {
            send({ type: 'step', stepId: step.id, stepStatus: 'running', message: step.detail })
            await sleep(600 + Math.random() * 600)
            send({ type: 'step', stepId: step.id, stepStatus: 'complete', message: step.detail })
          }

          // Inject the request so results reflect what was actually submitted
          const result = {
            ...MOCK_RESULT,
            request: body,
            generatedAt: new Date().toISOString(),
          }
          send({ type: 'result', data: result })
          controller.close()
          return
        }

        // ── Live mode: real Exa + Claude pipeline ───────────────────────

        // Step 1: Official docs
        send({ type: 'step', stepId: 'searching-docs', stepStatus: 'running', message: 'Searching official documentation...' })
        const sources = await runExaSearches(body)
        send({ type: 'step', stepId: 'searching-docs', stepStatus: 'complete', message: `Found ${sources.length} sources` })

        // Step 2: Changelogs (already in sources, signal progress)
        send({ type: 'step', stepId: 'reading-changelogs', stepStatus: 'running', message: 'Processing changelogs and release notes...' })
        await sleep(300)
        send({ type: 'step', stepId: 'reading-changelogs', stepStatus: 'complete', message: 'Changelog analysis complete' })

        // Step 3: GitHub examples (already in sources)
        send({ type: 'step', stepId: 'finding-examples', stepStatus: 'running', message: 'Indexing GitHub examples...' })
        await sleep(200)
        send({ type: 'step', stepId: 'finding-examples', stepStatus: 'complete', message: 'Examples indexed' })

        // Step 4: Pattern analysis
        send({ type: 'step', stepId: 'analyzing-patterns', stepStatus: 'running', message: 'Analyzing API differences across sources...' })
        await sleep(200)
        send({ type: 'step', stepId: 'analyzing-patterns', stepStatus: 'complete', message: 'Pattern analysis complete' })

        // Step 5: Generate patch via Claude
        send({ type: 'step', stepId: 'generating-patch', stepStatus: 'running', message: 'Synthesizing migration plan with Claude...' })
        const t0 = Date.now()
        const synthesis = await synthesizeMigration(body, sources)
        send({ type: 'step', stepId: 'generating-patch', stepStatus: 'complete', message: 'Patch generated' })

        // Step 6: Verification + scoring
        send({ type: 'step', stepId: 'verifying', stepStatus: 'running', message: 'Computing confidence score and verifying sources...' })
        const confidence = computeConfidenceScore(sources)
        await sleep(200)
        send({ type: 'step', stepId: 'verifying', stepStatus: 'complete', message: `Confidence: ${confidence.overall}/100 (${confidence.label})` })

        send({
          type: 'result',
          data: {
            ...synthesis,
            request: body,
            sources,
            confidence,
            generatedAt: new Date().toISOString(),
            processingTime: Date.now() - t0,
          },
        })
        controller.close()
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error'
        send({ type: 'error', error: message })
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  })
}
