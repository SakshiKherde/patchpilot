'use client'

import { useState } from 'react'
import { ExternalLink, ChevronDown, ChevronUp, BookOpen, GitBranch, ScrollText, MessageCircle, Code2, Users, HelpCircle } from 'lucide-react'
import type { SourceEvidence, SourceType } from '@/types'
import { SOURCE_LABEL, SOURCE_CREDIBILITY } from '@/types'
import { cn, formatDate, sourceTypeColor, credibilityBar } from '@/lib/utils'

const SOURCE_ICON: Record<SourceType, React.ReactNode> = {
  'official-docs': <BookOpen size={12} />,
  'github-repo': <GitBranch size={12} />,
  changelog: <ScrollText size={12} />,
  'maintainer-issue': <MessageCircle size={12} />,
  example: <Code2 size={12} />,
  community: <Users size={12} />,
  stackoverflow: <HelpCircle size={12} />,
}

interface SourceCardProps {
  source: SourceEvidence
  index: number
}

export function SourceCard({ source, index }: SourceCardProps) {
  const [expanded, setExpanded] = useState(false)
  const credPct = Math.round(source.credibilityScore * 100)

  return (
    <div
      className="rounded-lg border border-surface-3 bg-surface-1 overflow-hidden hover:border-surface-4 transition-colors"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Card header */}
      <div className="p-4 space-y-2">
        <div className="flex items-start gap-2 justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className={cn('inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded border font-medium', sourceTypeColor(source.sourceType))}>
                {SOURCE_ICON[source.sourceType]}
                {SOURCE_LABEL[source.sourceType]}
              </span>
              <span className="text-xs text-gray-500">{formatDate(source.date)}</span>
            </div>
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-medium text-gray-200 hover:text-accent-blue transition-colors line-clamp-2 flex items-start gap-1.5 group"
            >
              <span className="flex-1">{source.title}</span>
              <ExternalLink size={12} className="flex-shrink-0 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </a>
            <p className="text-xs text-gray-500 mt-0.5">{source.domain}</p>
          </div>
        </div>

        {/* Credibility bar */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500 w-20 flex-shrink-0">Credibility</span>
          <div className="flex-1 h-1 rounded-full bg-surface-3">
            <div
              className={cn('h-full rounded-full', credibilityBar(source.credibilityScore))}
              style={{ width: `${credPct}%` }}
            />
          </div>
          <span className="text-xs font-mono text-gray-400 w-8 text-right">{credPct}%</span>
        </div>

        {/* What it proves */}
        <p className="text-xs text-gray-400 italic">{source.whatItProves}</p>
      </div>

      {/* Expandable excerpt + highlights */}
      <div className="border-t border-surface-3">
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-between px-4 py-2 text-xs text-gray-500 hover:text-gray-300 hover:bg-surface-2 transition-colors"
        >
          <span>View excerpt</span>
          {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </button>

        {expanded && (
          <div className="px-4 pb-4 space-y-3">
            {source.highlights && source.highlights.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Key Highlights</p>
                {source.highlights.map((h, i) => (
                  <div key={i} className="flex gap-2 text-xs text-gray-300 leading-relaxed">
                    <span className="text-accent-blue flex-shrink-0 mt-0.5">•</span>
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            )}
            {source.excerpt && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Excerpt</p>
                <p className="text-xs text-gray-400 leading-relaxed bg-surface-2 p-3 rounded-md border border-surface-3">
                  {source.excerpt}
                </p>
              </div>
            )}
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-accent-blue hover:underline"
            >
              Open source <ExternalLink size={11} />
            </a>
          </div>
        )}
      </div>
    </div>
  )
}
