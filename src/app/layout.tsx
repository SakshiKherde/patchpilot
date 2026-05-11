import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'PatchPilot — Security Patch Agent',
  description:
    'Find vulnerable or deprecated code patterns and get a verified, source-backed fix — searched from live CVE databases, OWASP, and official security advisories.',
  keywords: ['security', 'CVE', 'code migration', 'OWASP', 'password hashing', 'secure coding', 'developer tools'],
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
