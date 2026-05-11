'use client'

import { useEffect, useState } from 'react'
import { Shield, ShieldCheck, ShieldAlert, ShieldX, Info } from 'lucide-react'
import type { ConfidenceScore } from '@/types'
import { cn, confidenceLabelColor, confidenceGradientClass } from '@/lib/utils'

interface ConfidenceMeterProps {
  confidence: ConfidenceScore
}

const LABEL_MAP: Record<string, string> = {
  'very-high': 'Very High',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  'very-low': 'Very Low',
}

const ICON_MAP: Record<string, React.ReactNode> = {
  'very-high': <ShieldCheck size={16} />,
  high: <Shield size={16} />,
  medium: <Shield size={16} />,
  low: <ShieldAlert size={16} />,
  'very-low': <ShieldX size={16} />,
}

export function ConfidenceMeter({ confidence }: ConfidenceMeterProps) {
  const [animated, setAnimated] = useState(false)
  const [showBreakdown, setShowBreakdown] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), 100)
    return () => clearTimeout(t)
  }, [])

  const { overall, label, breakdown, explanation } = confidence
  const labelText = LABEL_MAP[label] ?? label
  const labelColor = confidenceLabelColor(label)
  const gradientClass = confidenceGradientClass(overall)

  const breakdownItems = [
    { label: 'Official sources', value: breakdown.officialSourcesFound, max: 25, unit: 'pts' },
    { label: 'Recency of evidence', value: breakdown.recencyScore, max: 20, unit: 'pts' },
    { label: 'Migration path clarity', value: breakdown.migrationPathClarity, max: 20, unit: 'pts' },
    { label: 'Corroborating examples', value: breakdown.corroboratingExamples, max: 10, unit: 'pts' },
    { label: 'Source credibility avg', value: breakdown.avgCredibilityScore, max: 10, unit: 'pts' },
    { label: 'Deprecation confirmed', value: breakdown.deprecationConfirmed ? 10 : 0, max: 10, unit: 'pts' },
    { label: 'New API documented', value: breakdown.newApiDocumented ? 5 : 0, max: 5, unit: 'pts' },
    { label: 'Ambiguity penalty', value: breakdown.ambiguityPenalty, max: 0, unit: 'pts', isNegative: true },
  ]

  return (
    <div className="p-4 rounded-xl border border-surface-3 bg-surface-1 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={cn('flex items-center', labelColor)}>{ICON_MAP[label]}</span>
          <span className="text-sm font-semibold text-gray-200">Migration Confidence</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn('text-2xl font-bold font-mono', labelColor)}>{overall}</span>
          <span className="text-gray-500 text-sm font-mono">/100</span>
          <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full border', labelColor,
            label === 'very-high' ? 'bg-accent-green/10 border-accent-green/40' :
            label === 'high' ? 'bg-accent-cyan/10 border-accent-cyan/40' :
            label === 'medium' ? 'bg-accent-yellow/10 border-accent-yellow/40' :
            label === 'low' ? 'bg-orange-400/10 border-orange-400/40' :
            'bg-accent-red/10 border-accent-red/40'
          )}>
            {labelText}
          </span>
        </div>
      </div>

      {/* Main bar */}
      <div className="h-2 rounded-full bg-surface-3 overflow-hidden">
        <div
          className={cn('h-full rounded-full bg-gradient-to-r confidence-bar-fill', gradientClass)}
          style={{ width: animated ? `${overall}%` : '0%' }}
        />
      </div>

      {/* Explanation */}
      <p className="text-xs text-gray-400 leading-relaxed">{explanation}</p>

      {/* Breakdown toggle */}
      <button
        onClick={() => setShowBreakdown(!showBreakdown)}
        className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-300 transition-colors"
      >
        <Info size={12} />
        {showBreakdown ? 'Hide' : 'Show'} scoring breakdown
      </button>

      {showBreakdown && (
        <div className="space-y-1.5 pt-1 animate-fade-in">
          {breakdownItems.map(item => (
            <div key={item.label} className="grid grid-cols-[1fr_auto_auto] gap-3 items-center">
              <span className="text-xs text-gray-500">{item.label}</span>
              <div className="w-24 h-1 rounded-full bg-surface-3 overflow-hidden">
                <div
                  className={cn(
                    'h-full rounded-full',
                    item.isNegative && item.value < 0
                      ? 'bg-accent-red'
                      : item.value >= item.max * 0.8
                      ? 'bg-accent-green'
                      : item.value >= item.max * 0.5
                      ? 'bg-accent-cyan'
                      : 'bg-accent-yellow'
                  )}
                  style={{
                    width: item.max > 0 ? `${Math.min(100, (Math.abs(item.value) / item.max) * 100)}%` : '0%',
                  }}
                />
              </div>
              <span
                className={cn(
                  'text-xs font-mono w-12 text-right',
                  item.isNegative && item.value < 0 ? 'text-accent-red' : 'text-gray-400'
                )}
              >
                {item.value >= 0 ? '+' : ''}{Math.round(item.value)}{item.unit}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
