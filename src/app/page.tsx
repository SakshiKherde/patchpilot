'use client'

import { useState, useCallback } from 'react'
import { GitBranch, Zap, Search, FileCode2, ShieldCheck, AlertCircle } from 'lucide-react'
import type { MigrationRequest, MigrationResult, AgentStep, StreamEvent } from '@/types'
import { InputPanel } from '@/components/InputPanel'
import { LoadingState } from '@/components/LoadingState'
import { ResultsDashboard } from '@/components/ResultsDashboard'

type Phase = 'idle' | 'loading' | 'results' | 'error'

export default function PatchPilot() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [agentSteps, setAgentSteps] = useState<AgentStep[]>([])
  const [result, setResult] = useState<MigrationResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isMockMode, setIsMockMode] = useState(false)

  const updateStep = useCallback((stepId: string, status: AgentStep['status'], detail?: string) => {
    setAgentSteps(prev => {
      const exists = prev.some(s => s.id === stepId)
      if (!exists) {
        return [...prev, { id: stepId, label: stepId, detail: detail ?? '', status, timestamp: Date.now() }]
      }
      return prev.map(s => s.id === stepId ? { ...s, status, detail: detail ?? s.detail, timestamp: Date.now() } : s)
    })
  }, [])

  const handleSubmit = useCallback(async (req: MigrationRequest) => {
    setPhase('loading')
    setAgentSteps([])
    setResult(null)
    setError(null)

    try {
      const res = await fetch('/api/migrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      })

      if (!res.ok || !res.body) {
        throw new Error(`Server error: ${res.status}`)
      }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const parts = buffer.split('\n\n')
        buffer = parts.pop() ?? ''

        for (const part of parts) {
          if (!part.startsWith('data: ')) continue
          let event: StreamEvent
          try {
            event = JSON.parse(part.slice(6))
          } catch {
            continue
          }

          if (event.type === 'step' && event.stepId) {
            updateStep(event.stepId, event.stepStatus ?? 'pending', event.message)
          } else if (event.type === 'result' && event.data) {
            setIsMockMode(!!event.data.isMock)
            setResult(event.data)
            setPhase('results')
          } else if (event.type === 'error') {
            setError(event.error ?? 'Unknown error')
            setPhase('error')
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      setPhase('error')
    }
  }, [updateStep])

  const handleReset = useCallback(() => {
    setPhase('idle')
    setAgentSteps([])
    setResult(null)
    setError(null)
  }, [])

  return (
    <div className="flex flex-col h-screen bg-surface-0">
      {/* Top navigation bar */}
      <header className="flex-shrink-0 flex items-center justify-between px-5 py-3 border-b border-surface-3 bg-surface-1 z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-accent-blue/20 border border-accent-blue/40 flex items-center justify-center">
            <GitBranch size={14} className="text-accent-blue" />
          </div>
          <span className="text-sm font-bold text-gray-100 tracking-tight">PatchPilot</span>
          <span className="hidden sm:block text-xs text-gray-600 border-l border-surface-3 pl-2.5 ml-1">
            Security Patch Agent
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span className="hidden md:flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-red animate-pulse" />
            Live CVE &amp; advisory search
          </span>
        </div>
      </header>

      {/* Main split layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left sidebar: Input panel */}
        <aside className="w-80 flex-shrink-0 border-r border-surface-3 flex flex-col overflow-hidden bg-surface-1">
          <InputPanel
            onSubmit={handleSubmit}
            isLoading={phase === 'loading'}
            hasResult={phase === 'results'}
            onReset={handleReset}
            isMockMode={isMockMode}
          />
        </aside>

        {/* Right pane: Hero / Loading / Results */}
        <main className="flex-1 overflow-hidden flex flex-col">
          {phase === 'idle' && <HeroContent />}
          {phase === 'loading' && <LoadingState steps={agentSteps} />}
          {phase === 'results' && result && <ResultsDashboard result={result} />}
          {phase === 'error' && <ErrorState message={error ?? 'Unknown error'} onRetry={handleReset} />}
        </main>
      </div>
    </div>
  )
}

function HeroContent() {
  return (
    <div className="flex flex-col items-center justify-center flex-1 px-8 py-16 text-center space-y-8">
      {/* Badge */}
      <div className="inline-flex items-center gap-2 text-xs text-accent-red bg-accent-red/10 border border-accent-red/30 px-3 py-1.5 rounded-full">
        <ShieldCheck size={11} />
        Searches live CVEs, advisories, and security patch notes
      </div>

      {/* Headline */}
      <div className="space-y-3 max-w-lg">
        <h1 className="text-3xl font-bold text-gray-100 tracking-tight leading-tight">
          Stale code is a
          <br />
          security risk.
        </h1>
        <p className="text-gray-400 text-base leading-relaxed">
          When a CVE drops or a security API is deprecated, AI tools give you the old vulnerable pattern.
          PatchPilot searches live advisories, patch notes, and secure coding references to give you a
          verified fix — with every change cited.
        </p>
      </div>

      {/* Feature grid */}
      <div className="grid grid-cols-2 gap-3 max-w-md w-full">
        {[
          { icon: <Search size={14} />, label: 'Live advisory search', desc: 'Searches CVE databases, GitHub Security Advisories, and official patch notes' },
          { icon: <FileCode2 size={14} />, label: 'Evidence-backed patch', desc: 'Every code change traced to a security advisory or official docs' },
          { icon: <ShieldCheck size={14} />, label: 'Confidence scoring', desc: 'Source credibility weighted 0–100 so you know what to trust' },
          { icon: <Zap size={14} />, label: 'Works on any stack', desc: 'Crypto APIs, auth libraries, dependency upgrades, deprecated patterns' },
        ].map(feature => (
          <div key={feature.label} className="p-3.5 rounded-xl border border-surface-3 bg-surface-1 text-left space-y-1.5 hover:border-surface-4 transition-colors">
            <div className="flex items-center gap-2 text-accent-red">
              {feature.icon}
              <span className="text-xs font-semibold text-gray-200">{feature.label}</span>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed">{feature.desc}</p>
          </div>
        ))}
      </div>

      <p className="text-xs text-gray-600 max-w-xs">
        Paste your vulnerable or outdated code in the left panel and click{' '}
        <span className="text-gray-400">Generate Source-Backed Patch</span>
      </p>
    </div>
  )
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center flex-1 px-8 py-16 text-center space-y-4">
      <div className="w-12 h-12 rounded-full bg-accent-red/10 border border-accent-red/30 flex items-center justify-center">
        <AlertCircle size={20} className="text-accent-red" />
      </div>
      <div className="space-y-1">
        <h3 className="text-base font-semibold text-gray-200">Migration failed</h3>
        <p className="text-sm text-gray-500 max-w-sm">{message}</p>
      </div>
      <button
        onClick={onRetry}
        className="text-sm text-accent-blue hover:underline"
      >
        Try again
      </button>
    </div>
  )
}
