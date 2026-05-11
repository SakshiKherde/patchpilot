import { AlertTriangle, ShieldAlert, AlertCircle, Info } from 'lucide-react'
import type { RiskAssessment, RiskLevel } from '@/types'
import { cn, riskLevelBg, riskLevelColor } from '@/lib/utils'

const RISK_ICON: Record<RiskLevel, React.ReactNode> = {
  critical: <AlertTriangle size={14} />,
  high: <ShieldAlert size={14} />,
  medium: <AlertCircle size={14} />,
  low: <Info size={14} />,
}

const RISK_LABEL: Record<string, string> = {
  'breaking-change': 'Breaking Change',
  'deprecated-method': 'Deprecated Method',
  'auth-config': 'Auth / Config',
  'streaming-behavior': 'Streaming Behavior',
  'runtime-constraint': 'Runtime Constraint',
  'version-mismatch': 'Version Mismatch',
  'missing-error-handling': 'Missing Error Handling',
  'unverified-pattern': 'Unverified Pattern',
}

interface RiskPanelProps {
  risks: RiskAssessment
}

export function RiskPanel({ risks }: RiskPanelProps) {
  const sorted = [...risks.risks].sort((a, b) => {
    const order: RiskLevel[] = ['critical', 'high', 'medium', 'low']
    return order.indexOf(a.severity) - order.indexOf(b.severity)
  })

  return (
    <div className="space-y-4">
      {/* Overall risk banner */}
      <div className={cn('flex items-start gap-3 p-4 rounded-xl border', riskLevelBg(risks.overallRisk))}>
        <span className={cn('flex-shrink-0 mt-0.5', riskLevelColor(risks.overallRisk))}>
          {RISK_ICON[risks.overallRisk]}
        </span>
        <div>
          <p className="text-sm font-semibold capitalize">{risks.overallRisk} Overall Risk</p>
          <p className="text-xs mt-0.5 opacity-80">{risks.summary}</p>
        </div>
      </div>

      {/* Individual risks */}
      <div className="space-y-3">
        {sorted.map((risk, i) => (
          <div key={i} className="rounded-xl border border-surface-3 bg-surface-1 p-4 space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={cn('flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded border', riskLevelBg(risk.severity))}>
                {RISK_ICON[risk.severity]}
                {risk.severity.charAt(0).toUpperCase() + risk.severity.slice(1)}
              </span>
              <span className="text-xs text-gray-400 bg-surface-2 px-2 py-0.5 rounded border border-surface-3">
                {RISK_LABEL[risk.type] ?? risk.type}
              </span>
            </div>
            <p className="text-sm text-gray-300">{risk.description}</p>
            <div className="flex gap-2 text-xs text-gray-400 bg-surface-2 rounded-lg p-2.5 border border-surface-3">
              <span className="text-accent-green flex-shrink-0 font-medium">Mitigation:</span>
              <span>{risk.mitigation}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
