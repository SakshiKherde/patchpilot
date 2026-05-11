import { ExternalLink, ArrowRight } from 'lucide-react'
import type { APIDifference } from '@/types'
import { SEVERITY_LABEL } from '@/types'
import { cn, severityBg } from '@/lib/utils'

interface APIDiffsPanelProps {
  differences: APIDifference[]
}

export function APIDiffsPanel({ differences }: APIDiffsPanelProps) {
  if (!differences.length) {
    return (
      <div className="text-center py-12 text-gray-500 text-sm">
        No API differences identified.
      </div>
    )
  }

  const sorted = [...differences].sort((a, b) => {
    const order = ['breaking', 'deprecated', 'changed', 'enhancement']
    return order.indexOf(a.severity) - order.indexOf(b.severity)
  })

  return (
    <div className="space-y-3">
      {sorted.map(diff => (
        <div key={diff.id} className="rounded-xl border border-surface-3 bg-surface-1 p-4 space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={cn('text-xs font-medium px-2 py-0.5 rounded border', severityBg(diff.severity))}>
              {SEVERITY_LABEL[diff.severity]}
            </span>
          </div>

          {/* Old → New */}
          <div className="grid grid-cols-[1fr_auto_1fr] gap-2 items-start">
            <div className="rounded-lg bg-red-950/20 border border-red-900/30 p-2.5">
              <p className="text-xs text-red-400 font-mono mb-1">Old</p>
              <code className="text-xs text-gray-300 font-mono break-all">{diff.oldPattern}</code>
            </div>
            <div className="flex items-center justify-center pt-6">
              <ArrowRight size={14} className="text-gray-500" />
            </div>
            <div className="rounded-lg bg-green-950/20 border border-green-900/30 p-2.5">
              <p className="text-xs text-green-400 font-mono mb-1">New</p>
              <code className="text-xs text-gray-300 font-mono break-all">{diff.newPattern}</code>
            </div>
          </div>

          {/* Reason */}
          <p className="text-sm text-gray-400">{diff.reasonForChange}</p>

          {/* Evidence links */}
          {diff.evidenceUrls.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {diff.evidenceUrls.slice(0, 2).map(url => (
                <a
                  key={url}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-accent-blue hover:underline"
                >
                  {new URL(url).hostname.replace('www.', '')}
                  <ExternalLink size={10} />
                </a>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
