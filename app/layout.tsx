import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { DebugPanel } from '@/components/debug-panel'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'CS2 Inventory Viewer',
  description: 'View your Counter-Strike 2 inventory with Steam authentication',
  keywords: ['CS2', 'Counter-Strike 2', 'Steam', 'Inventory', 'Gaming'],
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
        <DebugPanel />
      </body>
    </html>
  )
}
