'use client'

import { useState } from 'react'
import { Download, Clock, Database, Sparkles } from 'lucide-react'
import type { MigrationResult } from '@/types'
import { VerdictBanner } from './VerdictBanner'
import { ConfidenceMeter } from './ConfidenceMeter'
import { MigrationTimeline } from './MigrationTimeline'
import { CodeDiff } from './CodeDiff'
import { SourceCard } from './SourceCard'
import { APIDiffsPanel } from './APIDiffsPanel'
import { RiskPanel } from './RiskPanel'
import { cn } from '@/lib/utils'

type Tab = 'plan' | 'patch' | 'sources' | 'diffs' | 'risks'

const TABS: { id: Tab; label: string; count?: (r: MigrationResult) => number }[] = [
  { id: 'plan', label: 'Migration Plan', count: r => r.steps.length },
  { id: 'patch', label: 'Code Patch' },
  { id: 'sources', label: 'Sources', count: r => r.sources.length },
  { id: 'diffs', label: 'API Diffs', count: r => r.differences.length },
  { id: 'risks', label: 'Risks', count: r => r.risks.risks.length },
]

interface ResultsDashboardProps {
  result: MigrationResult
}

export function ResultsDashboard({ result }: ResultsDashboardProps) {
  const [activeTab, setActiveTab] = useState<Tab>('plan')

  const exportReport = () => {
    const report = buildReport(result)
    const blob = new Blob([report], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `patchpilot-migration-${Date.now()}.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Results header bar */}
      <div className="flex-shrink-0 flex items-center justify-between px-6 py-3 border-b border-surface-3 bg-surface-1">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-accent-green">
            <Sparkles size={12} />
            <span className="font-medium">Migration analysis complete</span>
          </div>
          {result.isMock && (
            <span className="text-xs text-accent-yellow bg-accent-yellow/10 border border-accent-yellow/30 px-2 py-0.5 rounded-full">
              Demo mode
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <Database size={11} />
            {result.sources.length} sources
          </span>
          <span className="flex items-center gap-1">
            <Clock size={11} />
            {(result.processingTime / 1000).toFixed(1)}s
          </span>
          <button
            onClick={exportReport}
            className="flex items-center gap-1.5 text-gray-400 hover:text-gray-200 hover:bg-surface-3 px-2.5 py-1.5 rounded-lg transition-colors border border-surface-3"
          >
            <Download size={11} />
            Export report
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="p-6 space-y-5 max-w-none">
          {/* Verdict + confidence — always visible */}
          <VerdictBanner verdict={result.verdict} />
          <ConfidenceMeter confidence={result.confidence} />

          {/* Tabs */}
          <div className="border-b border-surface-3">
            <nav className="flex gap-1 overflow-x-auto">
              {TABS.map(tab => {
                const count = tab.count?.(result)
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      'flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors',
                      activeTab === tab.id
                        ? 'border-accent-blue text-accent-blue'
                        : 'border-transparent text-gray-400 hover:text-gray-200 hover:border-surface-4'
                    )}
                  >
                    {tab.label}
                    {count !== undefined && (
                      <span className={cn(
                        'text-xs rounded-full px-1.5 py-0.5 font-mono',
                        activeTab === tab.id
                          ? 'bg-accent-blue/20 text-accent-blue'
                          : 'bg-surface-2 text-gray-500'
                      )}>
                        {count}
                      </span>
                    )}
                  </button>
                )
              })}
            </nav>
          </div>

          {/* Tab content */}
          <div className="animate-fade-in">
            {activeTab === 'plan' && (
              <MigrationTimeline steps={result.steps} />
            )}
            {activeTab === 'patch' && (
              <CodeDiff patch={result.patch} />
            )}
            {activeTab === 'sources' && (
              <div className="space-y-4">
                <p className="text-sm text-gray-400">
                  {result.sources.length} sources retrieved via Exa, ranked by credibility
                </p>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {result.sources.map((source, i) => (
                    <SourceCard key={source.id} source={source} index={i} />
                  ))}
                </div>
              </div>
            )}
            {activeTab === 'diffs' && (
              <APIDiffsPanel differences={result.differences} />
            )}
            {activeTab === 'risks' && (
              <RiskPanel risks={result.risks} />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function buildReport(result: MigrationResult): string {
  const lines: string[] = [
    `# PatchPilot Migration Report`,
    ``,
    `**Generated:** ${new Date(result.generatedAt).toLocaleString()}`,
    `**Processing time:** ${(result.processingTime / 1000).toFixed(1)}s`,
    `**Confidence:** ${result.confidence.overall}/100 (${result.confidence.label})`,
    ``,
    `## Migration Request`,
    `- **From:** ${result.request.currentLibrary}`,
    `- **To:** ${result.request.targetLibrary}`,
    `- **Task:** ${result.request.task}`,
    ``,
    `## Verdict`,
    `**${result.verdict.verdict.toUpperCase()}** — ${result.verdict.migrationComplexity} complexity`,
    ``,
    result.verdict.summary,
    ``,
    `### API Change Summary`,
    result.verdict.apiChangeSummary,
    ``,
    `### Breaking Changes`,
    ...result.verdict.breakingChanges.map(b => `- ${b}`),
    ``,
    `### Deprecations`,
    ...result.verdict.deprecations.map(d => `- ${d}`),
    ``,
    `## Migration Steps`,
    ...result.steps.map(s =>
      `### Step ${s.stepNumber}: ${s.stepTitle} [${s.riskLevel} risk]\n${s.explanation}`
    ),
    ``,
    `## Patched Code`,
    '```' + result.patch.language,
    result.patch.patchedCode,
    '```',
    ``,
    `## Sources`,
    ...result.sources.map(
      s => `- [${s.title}](${s.url}) — ${s.sourceType} (${Math.round(s.credibilityScore * 100)}% credibility)`
    ),
    ``,
    `## Risk Assessment`,
    `**Overall:** ${result.risks.overallRisk}`,
    ``,
    ...result.risks.risks.map(
      r => `### ${r.type} [${r.severity}]\n${r.description}\n\n**Mitigation:** ${r.mitigation}`
    ),
    ``,
    `---`,
    `*Generated by [PatchPilot](https://github.com/patchpilot) powered by Exa + Claude*`,
  ]
  return lines.join('\n')
}
