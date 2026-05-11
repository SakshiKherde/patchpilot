# PatchPilot

**An AI agent that finds vulnerable or deprecated code patterns and generates a verified, source-backed fix.**

I built this because I kept running into the same problem: a CVE drops, a security API gets deprecated, or a library ships a breaking security patch — and every AI coding tool gives you the old vulnerable pattern. They're trained on historical data. They don't know what changed last week.

PatchPilot searches live security advisories, CVE databases, official patch notes, and secure coding references in real time, then generates a patch where every change is cited to a source you can verify.

---

## What it does

Paste in code that uses a deprecated or vulnerable pattern. Tell it what you're migrating to. It runs a set of targeted searches — OWASP, NIST, CVE databases, GitHub Security Advisories, official library docs — and comes back with:

- A migration verdict and complexity assessment
- Step-by-step migration plan with before/after code for each change
- Full patched file ready to copy
- Source-backed evidence for every decision
- Confidence score weighted by source credibility
- Risk assessment with specific mitigations

---

## Use cases

- Replacing broken crypto patterns (MD5/SHA1 for passwords → bcrypt/Argon2)
- Migrating deprecated auth libraries to current versions
- Fixing vulnerable dependency patterns flagged by CVEs
- Updating TLS/SSL configurations to current standards
- Replacing deprecated Node.js crypto APIs
- Any security-relevant library or SDK version bump

---

## Quick start

```bash
git clone https://github.com/SakshiKherde/patchpilot
cd patchpilot
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

No API keys? It runs in **demo mode** with a pre-built example (MD5 password hashing → bcrypt migration).

---

## Environment variables

```bash
EXA_API_KEY=your_exa_api_key          # https://exa.ai
ANTHROPIC_API_KEY=your_anthropic_key  # https://console.anthropic.com
```

Both optional — demo mode activates automatically if either is missing.

---

## How it works

**Retrieval.** When you submit a migration request, five parallel [Exa](https://exa.ai) searches run:

| Search intent | What it finds |
|---|---|
| Official docs | Current API documentation and secure coding guides |
| Security advisories | CVE entries, GitHub Security Advisories, OWASP pages |
| Changelog / patch notes | What specifically changed in the relevant version |
| Code examples | Real secure implementations on GitHub |
| Deprecation notices | Explicit confirmation the old pattern is gone |

Exa's neural search surfaces the right sources even when the query doesn't contain exact keywords — it understands developer intent.

**Ranking.** Sources are ranked by credibility: official docs and standards bodies (OWASP, NIST, MITRE) score highest, community posts lowest. The confidence score (0–100) is computed from source credibility, recency, and whether deprecation is explicitly confirmed.

**Synthesis.** The retrieved sources go to Claude with the original code. It produces a structured migration plan: what changed, why it's a security issue, step-by-step fix with code, and a complete patched file.

**Streaming.** Everything streams back via SSE — each agent step updates in real time so you can see the retrieval happening, not just wait for a result.

---

## Architecture

```
src/
├── app/
│   ├── page.tsx                 # Main app — SSE client, phase state
│   └── api/migrate/route.ts     # Streaming endpoint — runs live or mock pipeline
├── components/
│   ├── InputPanel.tsx           # Left sidebar form
│   ├── LoadingState.tsx         # Animated agent steps
│   ├── ResultsDashboard.tsx     # Tabbed results view
│   ├── VerdictBanner.tsx        # Migration verdict
│   ├── ConfidenceMeter.tsx      # Score + breakdown
│   ├── MigrationTimeline.tsx    # Step-by-step with code diffs
│   ├── CodeDiff.tsx             # Split/unified before-after view
│   ├── SourceCard.tsx           # Evidence card with credibility bar
│   ├── APIDiffsPanel.tsx        # Pattern diff grid
│   └── RiskPanel.tsx            # Risk list with mitigations
├── lib/
│   ├── exa.ts                   # Search queries + source classification
│   ├── synthesis.ts             # Claude prompt + JSON parsing
│   ├── scoring.ts               # Confidence score algorithm
│   └── mock-data.ts             # Demo mode data (MD5 → bcrypt example)
└── types/index.ts               # Full TypeScript data model
```

**Stack:** Next.js 14 (App Router) · TypeScript · Tailwind CSS · Exa Search API · Anthropic Claude · react-syntax-highlighter

---

## Confidence scoring

```
Score = officialSources(25pts)    # OWASP, NIST, CVE databases found
      + recency(20pts)            # How recent the evidence is
      + pathClarity(20pts)        # Number of corroborating sources
      + deprecationConfirmed(10pts) # Explicit "deprecated/removed" in sources
      + newPatternDocumented(5pts)
      + examples(10pts)           # Real code examples found
      + credibility(10pts)        # Avg credibility across sources
      - ambiguityPenalty(10pts)   # Fewer than 3 sources found
```

Source credibility: OWASP/NIST/MITRE (0.97–0.99) · Official docs (0.95) · Changelog (0.92) · GitHub (0.85) · Community (0.45)

---

## Demo mode

If API keys aren't set, the app loads a complete worked example:

- **Old code:** MD5 password hashing — no salt, no cost factor, 8.5 billion cracks/second on a consumer GPU
- **Migration target:** bcrypt with salt rounds 12 (OWASP recommended)
- **Sources:** OWASP Password Storage Cheat Sheet, NIST SP 800-63B, MITRE CWE-916, bcrypt library docs, Node.js security guide
- **Confidence:** 94/100
- **Risk flagged:** Existing MD5 hashes in the database are incompatible — migration strategy included

All 6 agent steps animate in real time even in demo mode.
