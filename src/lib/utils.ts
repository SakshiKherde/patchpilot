import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { RiskLevel, ConfidenceLabel, DiffSeverity, SourceType } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateStr?: string): string {
  if (!dateStr) return 'Unknown date'
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return 'Unknown date'
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

export function getDomain(url: string): string {
  try {
    return new URL(url).hostname.replace('www.', '')
  } catch {
    return url
  }
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str
  return str.slice(0, maxLength) + '...'
}

export function riskLevelColor(level: RiskLevel): string {
  switch (level) {
    case 'low': return 'text-accent-green'
    case 'medium': return 'text-accent-yellow'
    case 'high': return 'text-orange-400'
    case 'critical': return 'text-accent-red'
  }
}

export function riskLevelBg(level: RiskLevel): string {
  switch (level) {
    case 'low': return 'bg-accent-green/10 border-accent-green/30 text-accent-green'
    case 'medium': return 'bg-accent-yellow/10 border-accent-yellow/30 text-accent-yellow'
    case 'high': return 'bg-orange-400/10 border-orange-400/30 text-orange-400'
    case 'critical': return 'bg-accent-red/10 border-accent-red/30 text-accent-red'
  }
}

export function severityBg(severity: DiffSeverity): string {
  switch (severity) {
    case 'breaking': return 'bg-accent-red/10 border-accent-red/30 text-accent-red'
    case 'deprecated': return 'bg-accent-yellow/10 border-accent-yellow/30 text-accent-yellow'
    case 'changed': return 'bg-accent-blue/10 border-accent-blue/30 text-accent-blue'
    case 'enhancement': return 'bg-accent-green/10 border-accent-green/30 text-accent-green'
  }
}

export function confidenceLabelColor(label: ConfidenceLabel): string {
  switch (label) {
    case 'very-high': return 'text-accent-green'
    case 'high': return 'text-accent-cyan'
    case 'medium': return 'text-accent-yellow'
    case 'low': return 'text-orange-400'
    case 'very-low': return 'text-accent-red'
  }
}

export function confidenceGradientClass(score: number): string {
  if (score >= 80) return 'from-accent-green to-accent-cyan'
  if (score >= 60) return 'from-accent-cyan to-accent-blue'
  if (score >= 40) return 'from-accent-yellow to-orange-400'
  return 'from-accent-red to-orange-400'
}

export function sourceTypeColor(sourceType: SourceType): string {
  switch (sourceType) {
    case 'official-docs': return 'border-accent-blue text-accent-blue bg-accent-blue/10'
    case 'changelog': return 'border-accent-green text-accent-green bg-accent-green/10'
    case 'github-repo': return 'border-accent-purple text-accent-purple bg-accent-purple/10'
    case 'maintainer-issue': return 'border-accent-yellow text-accent-yellow bg-accent-yellow/10'
    case 'example': return 'border-accent-cyan text-accent-cyan bg-accent-cyan/10'
    case 'community': return 'border-surface-4 text-gray-400 bg-surface-3'
    case 'stackoverflow': return 'border-orange-400 text-orange-400 bg-orange-400/10'
  }
}

export function credibilityBar(score: number): string {
  if (score >= 0.9) return 'bg-accent-green'
  if (score >= 0.75) return 'bg-accent-cyan'
  if (score >= 0.6) return 'bg-accent-yellow'
  return 'bg-orange-400'
}
