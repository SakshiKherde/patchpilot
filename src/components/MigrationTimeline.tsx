'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import type { MigrationStep } from '@/types'
import { cn, riskLevelBg } from '@/lib/utils'

interface MigrationTimelineProps {
  steps: MigrationStep[]
}

export function MigrationTimeline({ steps }: MigrationTimelineProps) {
  return (
    <div className="space-y-0">
      {steps.map((step, i) => (
        <StepCard key={step.stepNumber} step={step} isLast={i === steps.length - 1} />
      ))}
    </div>
  )
}

function StepCard({ step, isLast }: { step: MigrationStep; isLast: boolean }) {
  const [expanded, setExpanded] = useState(step.stepNumber <= 2)

  return (
    <div className="relative">
      {/* Vertical timeline line */}
      {!isLast && (
        <div className="absolute left-4 top-10 bottom-0 w-px bg-surface-3" />
      )}

      <div className="flex gap-4">
        {/* Step number circle */}
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-surface-2 border-2 border-surface-3 flex items-center justify-center z-10">
          <span className="text-xs font-bold text-gray-300">{step.stepNumber}</span>
        </div>

        {/* Card */}
        <div className="flex-1 mb-4 rounded-xl border border-surface-3 bg-surface-1 overflow-hidden">
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full flex items-start gap-3 p-4 text-left hover:bg-surface-2/50 transition-colors"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className="text-sm font-semibold text-gray-200">{step.stepTitle}</span>
                <span className={cn('text-xs px-2 py-0.5 rounded border font-medium', riskLevelBg(step.riskLevel))}>
                  {step.riskLevel} risk
                </span>
              </div>
              {!expanded && (
                <p className="text-xs text-gray-500 line-clamp-1">{step.explanation}</p>
              )}
            </div>
            <span className="flex-shrink-0 text-gray-500 mt-0.5">
              {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </span>
          </button>

          {expanded && (
            <div className="px-4 pb-4 space-y-4 border-t border-surface-3">
              <p className="text-sm text-gray-300 leading-relaxed pt-3">{step.explanation}</p>

              {step.codeChange && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Code Change</p>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-lg border border-red-900/40 overflow-hidden bg-[#0d1117]">
                      <div className="px-3 py-1.5 border-b border-red-900/40 bg-red-950/20">
                        <span className="text-xs text-red-400 font-mono">before</span>
                      </div>
                      <SyntaxHighlighter
                        language={step.codeChange.language}
                        style={oneDark}
                        customStyle={{ margin: 0, padding: '0.75rem', background: 'transparent', fontSize: '12px', lineHeight: '1.6' }}
                      >
                        {step.codeChange.before}
                      </SyntaxHighlighter>
                    </div>
                    <div className="rounded-lg border border-green-900/40 overflow-hidden bg-[#0d1117]">
                      <div className="px-3 py-1.5 border-b border-green-900/40 bg-green-950/20">
                        <span className="text-xs text-green-400 font-mono">after</span>
                      </div>
                      <SyntaxHighlighter
                        language={step.codeChange.language}
                        style={oneDark}
                        customStyle={{ margin: 0, padding: '0.75rem', background: 'transparent', fontSize: '12px', lineHeight: '1.6' }}
                      >
                        {step.codeChange.after}
                      </SyntaxHighlighter>
                    </div>
                  </div>
                  {step.codeChange.explanation && (
                    <p className="text-xs text-gray-500 italic">{step.codeChange.explanation}</p>
                  )}
                </div>
              )}

              {step.evidence.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Evidence</p>
                  {step.evidence.slice(0, 2).map(ev => (
                    <a
                      key={ev.id}
                      href={ev.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-xs text-gray-400 hover:text-accent-blue transition-colors group"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-accent-blue flex-shrink-0" />
                      <span className="flex-1 truncate">{ev.title}</span>
                      <ExternalLink size={10} className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
