import { TradeCreator } from '@/components/trade-creator'
import { getUserFromCookie } from '@/lib/auth'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default async function NewTradePage() {
  const cookieStore = cookies()
  const user = await getUserFromCookie(cookieStore)
  
  if (!user) {
    redirect('/')
  }

  if (!user.tradeToken && !user.tradeUrl) {
    redirect('/inventory')
  }

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">
            <Link 
              href="/inventory"
              className="flex items-center text-slate-300 hover:text-white transition-colors mr-6"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Inventory
            </Link>
            <h1 className="text-xl font-bold text-white">Create New Trade</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <TradeCreator user={user} />
      </main>
    </div>
  )
}
