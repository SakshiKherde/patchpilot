'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { cn } from '@/lib/utils'

interface CodeBlockProps {
  code: string
  language?: string
  label?: string
  className?: string
  maxHeight?: string
}

export function CodeBlock({
  code,
  language = 'typescript',
  label,
  className,
  maxHeight = '400px',
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className={cn('rounded-lg border border-surface-3 overflow-hidden bg-[#0d1117]', className)}>
      <div className="flex items-center justify-between px-4 py-2 border-b border-surface-3 bg-surface-1">
        {label && (
          <span className="text-xs font-mono text-gray-400 uppercase tracking-wider">{label}</span>
        )}
        <button
          onClick={handleCopy}
          className="ml-auto flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-200 transition-colors px-2 py-1 rounded hover:bg-surface-3"
        >
          {copied ? (
            <>
              <Check size={12} className="text-accent-green" />
              <span className="text-accent-green">Copied</span>
            </>
          ) : (
            <>
              <Copy size={12} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="overflow-auto syntax-block" style={{ maxHeight }}>
        <SyntaxHighlighter
          language={language}
          style={oneDark}
          customStyle={{
            margin: 0,
            padding: '1rem',
            background: 'transparent',
            fontSize: '13px',
            lineHeight: '1.6',
          }}
          showLineNumbers
          lineNumberStyle={{ color: '#484f58', minWidth: '2.5em', paddingRight: '1em' }}
          wrapLines
        >
          {code}
        </SyntaxHighlighter>
      </div>
    </div>
  )
}
