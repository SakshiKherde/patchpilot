# PatchPilot

**An AI migration agent that fixes stale code using live docs, changelogs, GitHub issues, and real implementation examples.**

> "AI coding tools are amazing until the docs change. The problem is not generation anymore — it is freshness, verification, and trust."

PatchPilot uses Exa as the live retrieval layer for a coding agent. It searches current docs, changelogs, GitHub examples, and release notes, then turns that into a verified migration plan and source-backed code patch.

---

## Quick Start

```bash
git clone <repo>
cd patchpilot
npm install

# Copy env file and fill in keys
cp .env.example .env.local

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

**No API keys?** The app runs in **Demo Mode** automatically — see [Mock Mode](#mock-mode).

---

## Environment Variables

```bash
# Required for live mode
EXA_API_KEY=your_exa_api_key          # https://exa.ai
ANTHROPIC_API_KEY=your_anthropic_key  # https://console.anthropic.com
```

Both keys are optional. If either is missing, the app uses pre-built demo data.

---

## Mock / Demo Mode

If `EXA_API_KEY` or `ANTHROPIC_API_KEY` is not set, PatchPilot automatically runs in **Demo Mode**:

- All 6 agent steps animate in real-time (simulated with realistic delays)
- Results show a complete worked example: OpenAI SDK v3 Pages Router → SDK v4 + Responses API
- A `Demo mode` badge appears on the result
- The form is still interactive — the results always reflect the submitted code

**Use this for live demos when you don't want to depend on network calls.**

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                         PatchPilot                          │
├──────────────────────┬──────────────────────────────────────┤
│  Client (React)      │   Server (Next.js API Route)         │
│                      │                                      │
│  InputPanel          │   POST /api/migrate (SSE stream)     │
│    └─ code textarea  │    ├─ Step 1: 5 parallel Exa queries  │
│    └─ library fields │    │   ├─ official-docs              │
│    └─ submit         │    │   ├─ changelog                  │
│                      │    │   ├─ migration-guide            │
│  LoadingState  ←─────┤    │   ├─ github-examples           │
│    └─ AgentStepRow×6 │    │   └─ deprecation-notice        │
│                      │    ├─ Step 2: Source credibility rank │
│  ResultsDashboard    │    ├─ Step 3: Claude synthesis       │
│    ├─ VerdictBanner  │    ├─ Step 4: Confidence scoring     │
│    ├─ ConfidenceMeter│    └─ Step 5: Stream MigrationResult │
│    ├─ Tabs           │                                      │
│    │  ├─ Plan        │   Mock Mode: same SSE interface,     │
│    │  ├─ Patch       │   pre-built result, simulated delays │
│    │  ├─ Sources     │                                      │
│    │  ├─ API Diffs   │                                      │
│    │  └─ Risks       │                                      │
│    └─ ActionBar      │                                      │
└──────────────────────┴──────────────────────────────────────┘
```

### Data Flow

1. User submits `MigrationRequest` via form
2. Client opens SSE stream to `POST /api/migrate`
3. Server dispatches 5 parallel Exa searches
4. Each search result streams back step updates to the client
5. Server sends all sources to Claude for synthesis
6. Claude returns structured JSON: plan, patch, diffs, risks
7. Server computes confidence score, streams `MigrationResult`
8. Client renders full dashboard

---

## Exa Integration Strategy

PatchPilot runs **5 parallel neural searches** per migration request:

| Intent | Query Pattern | Purpose |
|--------|---------------|---------|
| `official-docs` | `{target} official documentation API reference` | Primary truth source |
| `changelog` | `{lib} breaking changes changelog migration` | Confirms deprecations |
| `migration-guide` | `migrate from {old} to {new} step by step` | Migration path |
| `github-examples` | `{target} {task} example` + `domain:github.com` | Real code patterns |
| `deprecation-notice` | `{old API} deprecated removed {lib}` | Explicit removal evidence |

**Key Exa features used:**
- `searchAndContents()` with `highlights` — extracts the most relevant sentences per page
- `type: 'neural'` — semantic search finds conceptually related content even without exact terms
- `startPublishedDate` — filters for recent evidence (changelogs, examples)
- `includeDomains` — pins searches to official or high-signal sources

**Source deduplication:** URLs are deduplicated, keeping the highest-credibility instance of each.

---

## Source Credibility Ranking

```
Official Docs     ████████████████████ 95%
Changelog         ███████████████████  92%
GitHub Repo       █████████████████    85%
Maintainer Issue  ███████████████      78%
Code Example      █████████████        65%
Community Post    █████████            45%
Stack Overflow    ████████             40%
```

Source type is inferred from URL patterns:
- `docs.*`, `/docs/`, `platform.*` → official-docs
- `github.com/*/releases` → changelog
- `github.com` → github-repo
- `github.com/*/issues` → maintainer-issue
- `stackoverflow.com` → stackoverflow

---

## Confidence Scoring

```
Score = officialSources(25pts)
      + recency(20pts)          ← avg age of sources, recent = higher
      + pathClarity(20pts)      ← number of sources found (min 5 for max)
      + deprecationBonus(10pts) ← if "deprecated/removed" found in excerpts
      + newApiDocumented(5pts)  ← if ≥1 official-docs source found
      + corroborating(10pts)    ← number of GitHub examples
      + credibility(10pts)      ← avg credibility score across sources
      - ambiguity(10pts)        ← penalty if fewer than 3 sources found
      ─────────────────────────
Max:  100pts
```

Labels: `very-high` (85+) · `high` (70+) · `medium` (50+) · `low` (30+) · `very-low` (<30)

---

## Prompting / Synthesis Strategy

Claude (claude-opus-4-7) receives:
1. The original code
2. Up to 12 ranked sources with titles, URLs, dates, excerpts, and highlighted sentences
3. Instructions to return a single structured JSON object

The prompt enforces:
- Grounding every claim in provided sources
- Flagging ambiguous or contradictory evidence
- Returning a complete, runnable patched file
- Identifying all breaking changes, deprecations, and risks with citations

The response is parsed from JSON. If Claude adds surrounding text, a regex extracts the first `{...}` block.

---

## TypeScript Data Model

```typescript
MigrationRequest   // User input: code, libraries, task, preferred domains
SourceEvidence     // title, url, sourceType, credibilityScore, whatItProves, highlights
APIDifference      // oldPattern, newPattern, reasonForChange, severity, evidenceUrls
MigrationStep      // stepTitle, explanation, codeChange (before/after), evidence, riskLevel
CodePatch          // originalCode, patchedCode, language, patchSummary, additions, deletions
RiskAssessment     // overallRisk, risks[], summary
ConfidenceScore    // overall (0-100), breakdown, label, explanation
VerificationReport // verdict, summary, deprecations, breakingChanges, newFeatures
MigrationResult    // All of the above + request + sources + generatedAt + processingTime
```

---

## Why This Use Case Matters to Exa

**The problem:** LLMs have a training cutoff. The average major SDK ships 4–8 breaking changes per year. Every coding agent that generates migration code from stale training data is generating incorrect, potentially production-breaking code.

**The solution:** Exa is not a search engine for humans — it is the live context layer for agents. PatchPilot demonstrates exactly this:
- Retrieval from the right sources (not random web results)
- Semantic search that understands developer intent
- Highlights that extract only the actionable sentences
- Domain filtering that pins results to authoritative sources

**The pattern PatchPilot proves:**
> Any coding agent that needs to reason about current APIs, SDKs, libraries, or frameworks needs Exa at its core.

This applies to: migration agents, code review tools, dependency update bots, PR suggestion agents, onboarding assistants, and documentation generators.

---

## Demo Script (2 minutes)

### Opening (20s)

> "AI coding tools are amazing until the docs change. The problem is not generation anymore — it is freshness, verification, and trust. I built PatchPilot to show what a coding agent looks like when it has access to live retrieval."

### Setup (20s)

> "The demo scenario is one every developer has hit: migrating from the old OpenAI JavaScript SDK to the new Responses API in a Next.js App Router endpoint. The old SDK used Configuration + OpenAIApi classes that no longer exist. Without live docs, an LLM will confidently write code against an API that was removed."

### Show the input (20s)

> "The input is minimal: existing code, current library, target library, task description. You can optionally pin it to specific domains — here I've told Exa to prioritize platform.openai.com and github.com/openai."

### Click the button and watch the agent run (30s)

> "When I submit this, PatchPilot dispatches 5 parallel Exa searches: official docs, changelog, migration guide, GitHub examples, and deprecation notices. Watch these steps run — this is the retrieval layer doing its job."

### Show the results (30s)

> "The result shows:
> - **Verdict**: Migration Required — and why
> - **Confidence score**: 91/100 — based on official sources found, recency, and deprecation confirmed in docs
> - **Migration plan**: 4 steps, each with before/after code and source citations
> - **Code patch**: the complete migrated file, side by side with the original
> - **Sources**: 6 live sources ranked by credibility — official OpenAI docs at 98%, GitHub migration guide at 90%
> - **Risk assessment**: 5 identified risks with mitigations"

> "Every change is grounded in a source. Nothing is hallucinated."

---

## Technical Talking Points

1. **Retrieval architecture, not just search.** PatchPilot runs 5 semantically targeted queries in parallel, not one generic search. Each query is designed for a specific signal: official truth, deprecation confirmation, real-world patterns, and migration precedent. This is the same pattern any serious coding agent needs.

2. **Source credibility as a first-class metric.** Not all search results are equal. PatchPilot builds a credibility hierarchy (official docs → changelog → GitHub → community) and uses it to weight the confidence score. Exa's neural search is tuned for this — it surfaces authoritative sources, not SEO-optimized blog posts.

3. **Structured grounding over free-form generation.** The Claude synthesis prompt is constrained to return structured JSON with every field cite-able back to a source. This is the difference between an LLM generating plausible-looking code and an agent generating verified code.

---

## PMM Talking Points

1. **The freshness problem is universal.** Every library, framework, API, and SDK ships breaking changes. Every coding agent that doesn't have live retrieval is generating code against a stale world model. Exa is the solution to this exact problem at infrastructure level.

2. **Exa is the live context layer for the AI coding stack.** GitHub Copilot, Cursor, Claude Code, and every other coding assistant needs to reason about current APIs. PatchPilot is a proof point that Exa can plug into any agentic coding workflow as the retrieval backbone.

3. **Trust, not just generation.** Developers don't just want code — they want code they can trust. Source-backed patches with credibility scores and citations turn AI-generated output into auditable, defensible migrations. Exa makes this possible by retrieving the authoritative sources.

---

## Product Roadmap Ideas

1. **GitHub App**: Run PatchPilot automatically on PRs when `package.json` changes are detected. Comment with migration suggestions when outdated API patterns are spotted.

2. **Dependency drift monitor**: Given a `package.json`, continuously scan for breaking changes across all dependencies and generate migration PRs before the developer even notices a problem.

3. **Agent SDK integration**: Ship PatchPilot as a tool that any AI coding agent (Claude Code, Copilot, Cursor) can call via MCP or function calling — adding live retrieval as a capability to existing agents.

---

## How Exa Could Market This Workflow

1. **"Exa gives coding agents a memory of the present."** Training data has a cutoff. APIs change. Exa is the live context layer that keeps coding agents correct as the world moves forward.

2. **"From search results to source-backed code."** Demo PatchPilot as the canonical example of Exa powering a full agentic workflow: retrieval → reasoning → verified output, not just a list of links.

3. **Partner with AI coding tool companies**: Cursor, Copilot, Claude Code, Replit — any tool that generates code against external APIs is a natural integration target. PatchPilot is the proof-of-concept that makes that pitch concrete.

---

## Smart Questions for the Exa Team

1. **"How does Exa handle domain freshness for fast-moving sources like GitHub release pages and official API docs that update in-place rather than publishing new URLs?"** This matters for migration use cases where the docs might be updated but the URL doesn't change.

2. **"Is there a recommended query strategy for retrieval in agentic multi-step workflows — specifically around when to use one broad query vs. multiple narrow intent-specific queries?"** PatchPilot uses 5 parallel narrow queries; curious if that's the optimal pattern.

3. **"What's the latency profile for `searchAndContents` with highlights enabled, and how does it change under parallel query load?"** For production coding agents, total latency to first meaningful context is a key UX metric.

---

## Project Structure

```
patchpilot/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout, metadata
│   │   ├── page.tsx            # Main app (SSE client, phase state)
│   │   ├── globals.css         # Dark theme, scrollbars, animations
│   │   └── api/migrate/
│   │       └── route.ts        # Streaming SSE endpoint (live + mock)
│   ├── components/
│   │   ├── InputPanel.tsx      # Left sidebar form
│   │   ├── LoadingState.tsx    # Animated agent steps
│   │   ├── ResultsDashboard.tsx# Tabbed results view
│   │   ├── VerdictBanner.tsx   # Migration verdict + summary
│   │   ├── ConfidenceMeter.tsx # Score bar + breakdown
│   │   ├── MigrationTimeline.tsx# Step-by-step with code diffs
│   │   ├── CodeDiff.tsx        # Split/unified before-after view
│   │   ├── CodeBlock.tsx       # Syntax-highlighted code block
│   │   ├── SourceCard.tsx      # Evidence card with credibility bar
│   │   ├── APIDiffsPanel.tsx   # API pattern diffs grid
│   │   └── RiskPanel.tsx       # Risk list with mitigations
│   ├── lib/
│   │   ├── exa.ts              # Exa search queries + source classification
│   │   ├── synthesis.ts        # Claude synthesis prompt + JSON parsing
│   │   ├── scoring.ts          # Confidence score computation
│   │   ├── mock-data.ts        # Full demo result for mock mode
│   │   └── utils.ts            # cn(), formatDate(), color helpers
│   └── types/
│       └── index.ts            # All TypeScript types and constants
├── .env.example
├── package.json
└── README.md
```

---

*Built for Exa work trial · Powered by [Exa Search](https://exa.ai) + [Claude](https://anthropic.com)*
