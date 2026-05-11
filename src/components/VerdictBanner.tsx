import { AlertTriangle, CheckCircle2, HelpCircle, ArrowRightCircle, Zap } from 'lucide-react'
import type { VerificationReport, Verdict, MigrationComplexity } from '@/types'
import { cn } from '@/lib/utils'

const VERDICT_CONFIG: Record<Verdict, {
  icon: React.ReactNode
  label: string
  color: string
  bg: string
  border: string
}> = {
  'migration-required': {
    icon: <AlertTriangle size={18} />,
    label: 'Migration Required',
    color: 'text-accent-red',
    bg: 'bg-red-950/30',
    border: 'border-red-800/40',
  },
  'migration-recommended': {
    icon: <ArrowRightCircle size={18} />,
    label: 'Migration Recommended',
    color: 'text-accent-yellow',
    bg: 'bg-yellow-950/20',
    border: 'border-yellow-800/40',
  },
  'already-current': {
    icon: <CheckCircle2 size={18} />,
    label: 'Already Current',
    color: 'text-accent-green',
    bg: 'bg-green-950/20',
    border: 'border-green-800/40',
  },
  unclear: {
    icon: <HelpCircle size={18} />,
    label: 'Unclear',
    color: 'text-gray-400',
    bg: 'bg-surface-2',
    border: 'border-surface-4',
  },
}

const COMPLEXITY_CONFIG: Record<MigrationComplexity, { label: string; color: string }> = {
  simple: { label: 'Simple', color: 'text-accent-green bg-accent-green/10 border-accent-green/30' },
  moderate: { label: 'Moderate', color: 'text-accent-yellow bg-accent-yellow/10 border-accent-yellow/30' },
  complex: { label: 'Complex', color: 'text-accent-red bg-accent-red/10 border-accent-red/30' },
}

interface VerdictBannerProps {
  verdict: VerificationReport
}

export function VerdictBanner({ verdict }: VerdictBannerProps) {
  const config = VERDICT_CONFIG[verdict.verdict]
  const complexity = COMPLEXITY_CONFIG[verdict.migrationComplexity]

  return (
    <div className={cn('rounded-xl border p-5 space-y-4', config.bg, config.border)}>
      {/* Verdict header */}
      <div className="flex items-start gap-3">
        <span className={cn('flex-shrink-0 mt-0.5', config.color)}>{config.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h2 className={cn('text-base font-semibold', config.color)}>{config.label}</h2>
            <span className={cn('text-xs font-medium px-2 py-0.5 rounded border', complexity.color)}>
              {complexity.label} migration
            </span>
          </div>
          <p className="text-sm text-gray-300 leading-relaxed">{verdict.summary}</p>
        </div>
      </div>

      {/* API change summary */}
      <div className="flex items-start gap-2 text-sm text-gray-400 bg-surface-1/50 rounded-lg px-3 py-2 border border-surface-3/50">
        <Zap size={14} className="flex-shrink-0 mt-0.5 text-accent-blue" />
        <span>{verdict.apiChangeSummary}</span>
      </div>

      {/* Three columns: deprecations, new features, breaking */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {verdict.deprecations.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-accent-yellow uppercase tracking-wider">Deprecated</p>
            <ul className="space-y-1">
              {verdict.deprecations.map((d, i) => (
                <li key={i} className="text-xs text-gray-400 flex gap-1.5">
                  <span className="text-accent-yellow flex-shrink-0">↓</span>
                  {d}
                </li>
              ))}
            </ul>
          </div>
        )}
        {verdict.breakingChanges.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-accent-red uppercase tracking-wider">Breaking Changes</p>
            <ul className="space-y-1">
              {verdict.breakingChanges.map((b, i) => (
                <li key={i} className="text-xs text-gray-400 flex gap-1.5">
                  <span className="text-accent-red flex-shrink-0">✕</span>
                  {b}
                </li>
              ))}
            </ul>
          </div>
        )}
        {verdict.newFeatures.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-accent-green uppercase tracking-wider">New Patterns</p>
            <ul className="space-y-1">
              {verdict.newFeatures.map((f, i) => (
                <li key={i} className="text-xs text-gray-400 flex gap-1.5">
                  <span className="text-accent-green flex-shrink-0">✓</span>
                  {f}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}
