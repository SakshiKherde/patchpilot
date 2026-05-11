'use client'

import { Check, Loader2, X, Circle } from 'lucide-react'
import type { AgentStep } from '@/types'
import { cn } from '@/lib/utils'

interface LoadingStateProps {
  steps: AgentStep[]
  currentStep?: string
}

const ALL_STEPS = [
  { id: 'searching-docs', label: 'Searching official docs', detail: 'Querying Exa for current API docs and references' },
  { id: 'reading-changelogs', label: 'Reading changelogs', detail: 'Extracting breaking changes and deprecation notices' },
  { id: 'finding-examples', label: 'Finding GitHub examples', detail: 'Locating real migration implementations' },
  { id: 'analyzing-patterns', label: 'Analyzing API differences', detail: 'Comparing old and new patterns across sources' },
  { id: 'generating-patch', label: 'Generating code patch', detail: 'Synthesizing evidence into corrected implementation' },
  { id: 'verifying', label: 'Verifying against sources', detail: 'Cross-referencing patch with official documentation' },
]

export function LoadingState({ steps }: LoadingStateProps) {
  const stepMap = new Map(steps.map(s => [s.id, s]))

  return (
    <div className="flex flex-col items-center justify-center py-16 px-8 space-y-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 text-sm text-accent-blue bg-accent-blue/10 border border-accent-blue/30 px-3 py-1.5 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-accent-blue pulse-dot" />
          Exa agent running
        </div>
        <h3 className="text-xl font-semibold text-gray-100">Searching live docs &amp; generating patch</h3>
        <p className="text-sm text-gray-500 max-w-sm">
          Running {ALL_STEPS.length} parallel Exa searches across docs, changelogs, and GitHub
        </p>
      </div>

      {/* Step list */}
      <div className="w-full max-w-md space-y-2">
        {ALL_STEPS.map((templateStep) => {
          const live = stepMap.get(templateStep.id)
          const status = live?.status ?? 'pending'
          const detail = live?.detail ?? templateStep.detail

          return (
            <div
              key={templateStep.id}
              className={cn(
                'flex items-start gap-3 p-3 rounded-lg border transition-all duration-300',
                status === 'running'
                  ? 'border-accent-blue/40 bg-accent-blue/5'
                  : status === 'complete'
                  ? 'border-accent-green/30 bg-accent-green/5'
                  : status === 'error'
                  ? 'border-accent-red/30 bg-accent-red/5'
                  : 'border-surface-3 bg-surface-1 opacity-50'
              )}
            >
              {/* Status icon */}
              <div className="flex-shrink-0 mt-0.5 w-4 h-4 flex items-center justify-center">
                {status === 'complete' && <Check size={14} className="text-accent-green" />}
                {status === 'running' && <Loader2 size={14} className="text-accent-blue animate-spin" />}
                {status === 'error' && <X size={14} className="text-accent-red" />}
                {status === 'pending' && <Circle size={14} className="text-gray-600" />}
              </div>

              {/* Step info */}
              <div className="flex-1 min-w-0">
                <p className={cn(
                  'text-sm font-medium',
                  status === 'running' ? 'text-accent-blue' :
                  status === 'complete' ? 'text-gray-200' :
                  status === 'error' ? 'text-accent-red' :
                  'text-gray-600'
                )}>
                  {templateStep.label}
                </p>
                {(status === 'running' || status === 'complete') && (
                  <p className="text-xs text-gray-500 mt-0.5 truncate">{detail}</p>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Exa attribution */}
      <div className="flex items-center gap-2 text-xs text-gray-600">
        <span>Powered by</span>
        <span className="font-semibold text-gray-400">Exa Search</span>
        <span>+</span>
        <span className="font-semibold text-gray-400">Claude</span>
      </div>
    </div>
  )
}
