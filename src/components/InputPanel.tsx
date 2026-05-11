'use client'

import { useState } from 'react'
import { Loader2, Zap, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react'
import type { MigrationRequest } from '@/types'
import { DEFAULT_REQUEST } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

interface InputPanelProps {
  onSubmit: (req: MigrationRequest) => void
  isLoading: boolean
  hasResult: boolean
  onReset: () => void
  isMockMode: boolean
}

export function InputPanel({ onSubmit, isLoading, hasResult, onReset, isMockMode }: InputPanelProps) {
  const [form, setForm] = useState<MigrationRequest>(DEFAULT_REQUEST)
  const [collapsed, setCollapsed] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.existingCode.trim() || !form.currentLibrary.trim() || !form.targetLibrary.trim()) return
    onSubmit(form)
  }

  const loadDefault = () => setForm(DEFAULT_REQUEST)

  const set = (field: keyof MigrationRequest) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setForm(prev => ({ ...prev, [field]: e.target.value }))

  if (collapsed && hasResult) {
    return (
      <div className="border-b border-surface-3 bg-surface-1">
        <button
          onClick={() => setCollapsed(false)}
          className="w-full flex items-center justify-between px-5 py-3 text-sm text-gray-400 hover:text-gray-200 hover:bg-surface-2 transition-colors"
        >
          <span className="flex items-center gap-2">
            <span className="font-medium text-gray-300">
              {form.currentLibrary}
            </span>
            <span className="text-gray-600">→</span>
            <span className="font-medium text-gray-300">{form.targetLibrary}</span>
          </span>
          <ChevronDown size={14} />
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Panel header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-surface-3 flex-shrink-0">
        <h2 className="text-sm font-semibold text-gray-200">Migration Request</h2>
        <div className="flex items-center gap-2">
          {isMockMode && (
            <span className="text-xs text-accent-yellow bg-accent-yellow/10 border border-accent-yellow/30 px-2 py-0.5 rounded-full">
              Demo mode
            </span>
          )}
          {hasResult && (
            <button
              onClick={() => setCollapsed(true)}
              className="text-gray-500 hover:text-gray-300 transition-colors"
            >
              <ChevronUp size={14} />
            </button>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-auto">
        <div className="flex-1 p-4 space-y-4 overflow-auto">
          {/* Code input */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
              Existing Code
            </label>
            <div className="rounded-lg border border-surface-3 overflow-hidden focus-within:border-accent-blue/60 transition-colors">
              <div className="flex items-center justify-between px-3 py-1.5 border-b border-surface-3 bg-surface-2">
                <span className="text-xs text-gray-500 font-mono">paste your code here</span>
                <button
                  type="button"
                  onClick={loadDefault}
                  className="text-xs text-gray-500 hover:text-accent-blue transition-colors"
                >
                  Load example
                </button>
              </div>
              <textarea
                value={form.existingCode}
                onChange={set('existingCode')}
                className="code-input w-full h-52 bg-[#0d1117] text-gray-200 p-3 placeholder:text-gray-700"
                placeholder="// Paste the code you want to migrate..."
                spellCheck={false}
              />
            </div>
          </div>

          {/* Current library */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
              Current Library / Framework
            </label>
            <input
              value={form.currentLibrary}
              onChange={set('currentLibrary')}
              className="w-full bg-surface-1 border border-surface-3 rounded-lg px-3 py-2 text-sm text-gray-200 placeholder:text-gray-600 focus:outline-none focus:border-accent-blue/60 transition-colors"
              placeholder="e.g. OpenAI JavaScript SDK v3"
            />
          </div>

          {/* Target library */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
              Target Library / Version
            </label>
            <input
              value={form.targetLibrary}
              onChange={set('targetLibrary')}
              className="w-full bg-surface-1 border border-surface-3 rounded-lg px-3 py-2 text-sm text-gray-200 placeholder:text-gray-600 focus:outline-none focus:border-accent-blue/60 transition-colors"
              placeholder="e.g. OpenAI SDK v4 + Responses API"
            />
          </div>

          {/* Task */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
              Migration Task
            </label>
            <textarea
              value={form.task}
              onChange={set('task')}
              rows={2}
              className="w-full bg-surface-1 border border-surface-3 rounded-lg px-3 py-2 text-sm text-gray-200 placeholder:text-gray-600 focus:outline-none focus:border-accent-blue/60 transition-colors resize-none"
              placeholder="e.g. Migrate chat completions endpoint to App Router with Responses API"
            />
          </div>

          {/* Preferred domains */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">
              Preferred Source Domains{' '}
              <span className="text-gray-600 normal-case font-normal">(optional)</span>
            </label>
            <input
              value={form.preferredDomains?.join(', ') ?? ''}
              onChange={e =>
                setForm(prev => ({
                  ...prev,
                  preferredDomains: e.target.value.split(',').map(d => d.trim()).filter(Boolean),
                }))
              }
              className="w-full bg-surface-1 border border-surface-3 rounded-lg px-3 py-2 text-sm text-gray-200 placeholder:text-gray-600 focus:outline-none focus:border-accent-blue/60 transition-colors font-mono"
              placeholder="platform.openai.com, github.com/openai"
            />
            <p className="text-xs text-gray-600">Exa will prioritize these domains in retrieval</p>
          </div>
        </div>

        {/* Footer buttons */}
        <div className="flex-shrink-0 p-4 pt-0 space-y-2">
          <button
            type="submit"
            disabled={isLoading || !form.existingCode.trim()}
            className={cn(
              'w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold transition-all',
              isLoading || !form.existingCode.trim()
                ? 'bg-surface-2 text-gray-600 cursor-not-allowed'
                : 'bg-accent-blue text-white hover:bg-blue-500 active:scale-[0.98] shadow-lg shadow-accent-blue/20'
            )}
          >
            {isLoading ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                Searching &amp; synthesizing...
              </>
            ) : (
              <>
                <Zap size={15} />
                Generate Source-Backed Patch
              </>
            )}
          </button>

          {hasResult && (
            <button
              type="button"
              onClick={onReset}
              className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-sm text-gray-400 hover:text-gray-200 hover:bg-surface-2 transition-colors"
            >
              <RotateCcw size={13} />
              Start over
            </button>
          )}
        </div>
      </form>
    </div>
  )
}
