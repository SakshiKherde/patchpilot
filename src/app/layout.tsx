import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'PatchPilot — AI Migration Agent with Live Docs',
  description:
    'PatchPilot uses Exa to migrate stale code with evidence from current docs, changelogs, and real implementation examples.',
  keywords: ['code migration', 'AI agent', 'Exa', 'SDK migration', 'developer tools'],
  openGraph: {
    title: 'PatchPilot',
    description: 'Your AI coding agent needs live docs.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark h-full">
      <body className="h-full bg-surface-0 text-gray-100 antialiased">{children}</body>
    </html>
  )
}
