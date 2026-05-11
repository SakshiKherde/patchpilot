'use client'

import { useState } from 'react'
import { Check, Copy, ArrowLeftRight, Rows } from 'lucide-react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import type { CodePatch } from '@/types'
import { cn } from '@/lib/utils'

interface CodeDiffProps {
  patch: CodePatch
}

export function CodeDiff({ patch }: CodeDiffProps) {
  const [view, setView] = useState<'split' | 'unified'>('split')
  const [copiedPatch, setCopiedPatch] = useState(false)

  const copyPatch = async () => {
    await navigator.clipboard.writeText(patch.patchedCode)
    setCopiedPatch(true)
    setTimeout(() => setCopiedPatch(false), 2000)
  }

  const codeStyle = {
    margin: 0,
    padding: '1rem',
    background: 'transparent',
    fontSize: '12.5px',
    lineHeight: '1.65',
  }

  return (
    <div className="space-y-3">
      {/* Header bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-400">
            <span className="text-accent-green font-mono">+{patch.additions}</span>{' '}
            <span className="text-accent-red font-mono">-{patch.deletions}</span>{' '}
            <span className="text-gray-500">{patch.linesChanged} lines changed</span>
          </span>
          <span className="text-xs font-mono text-gray-500 bg-surface-2 px-2 py-0.5 rounded border border-surface-3">
            {patch.language}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-md border border-surface-3 overflow-hidden text-xs">
            <button
              onClick={() => setView('split')}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 transition-colors',
                view === 'split' ? 'bg-surface-3 text-gray-100' : 'text-gray-400 hover:text-gray-200 hover:bg-surface-2'
              )}
            >
              <ArrowLeftRight size={12} />
              Split
            </button>
            <button
              onClick={() => setView('unified')}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 transition-colors border-l border-surface-3',
                view === 'unified' ? 'bg-surface-3 text-gray-100' : 'text-gray-400 hover:text-gray-200 hover:bg-surface-2'
              )}
            >
              <Rows size={12} />
              Unified
            </button>
          </div>
          <button
            onClick={copyPatch}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded border border-surface-3 text-gray-400 hover:text-gray-200 hover:bg-surface-2 transition-colors"
          >
            {copiedPatch ? (
              <><Check size={12} className="text-accent-green" /><span className="text-accent-green">Copied!</span></>
            ) : (
              <><Copy size={12} />Copy patch</>
            )}
          </button>
        </div>
      </div>

      {/* Patch summary */}
      {patch.patchSummary && (
        <div className="p-3 rounded-lg bg-surface-1 border border-surface-3 text-sm text-gray-300 leading-relaxed">
          {patch.patchSummary}
        </div>
      )}

      {view === 'split' ? (
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-red-900/40 overflow-hidden bg-[#0d1117]">
            <div className="flex items-center gap-2 px-4 py-2 border-b border-red-900/40 bg-red-950/20">
              <div className="w-2 h-2 rounded-full bg-accent-red" />
              <span className="text-xs font-mono text-red-400 uppercase tracking-wider">Before</span>
            </div>
            <div className="overflow-auto syntax-block" style={{ maxHeight: '480px' }}>
              <SyntaxHighlighter
                language={patch.language}
                style={oneDark}
                customStyle={codeStyle}
                showLineNumbers
                lineNumberStyle={{ color: '#484f58', minWidth: '2.5em', paddingRight: '1em' }}
              >
                {patch.originalCode}
              </SyntaxHighlighter>
            </div>
          </div>

          <div className="rounded-lg border border-green-900/40 overflow-hidden bg-[#0d1117]">
            <div className="flex items-center gap-2 px-4 py-2 border-b border-green-900/40 bg-green-950/20">
              <div className="w-2 h-2 rounded-full bg-accent-green" />
              <span className="text-xs font-mono text-green-400 uppercase tracking-wider">After</span>
            </div>
            <div className="overflow-auto syntax-block" style={{ maxHeight: '480px' }}>
              <SyntaxHighlighter
                language={patch.language}
                style={oneDark}
                customStyle={codeStyle}
                showLineNumbers
                lineNumberStyle={{ color: '#484f58', minWidth: '2.5em', paddingRight: '1em' }}
              >
                {patch.patchedCode}
              </SyntaxHighlighter>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-surface-3 overflow-hidden bg-[#0d1117]">
          <div className="flex items-center gap-2 px-4 py-2 border-b border-surface-3 bg-surface-1">
            <span className="text-xs font-mono text-gray-400 uppercase tracking-wider">Patched File</span>
          </div>
          <div className="overflow-auto syntax-block" style={{ maxHeight: '560px' }}>
            <SyntaxHighlighter
              language={patch.language}
              style={oneDark}
              customStyle={codeStyle}
              showLineNumbers
              lineNumberStyle={{ color: '#484f58', minWidth: '2.5em', paddingRight: '1em' }}
            >
              {patch.patchedCode}
            </SyntaxHighlighter>
          </div>
        </div>
      )}
    </div>
  )
}
