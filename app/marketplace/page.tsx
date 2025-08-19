import { MarketplaceView } from '@/components/marketplace-view'
import { getUserFromCookie } from '@/lib/auth'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Store } from 'lucide-react'

export default async function MarketplacePage() {
  const cookieStore = cookies()
  const user = await getUserFromCookie(cookieStore)
  
  if (!user) {
    redirect('/')
  }

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Link 
                href="/inventory"
                className="flex items-center text-slate-300 hover:text-white transition-colors mr-6"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Inventory
              </Link>
              <div className="flex items-center">
                <Store className="w-5 h-5 text-blue-400 mr-2" />
                <h1 className="text-xl font-bold text-white">CS2 Marketplace</h1>
              </div>
            </div>
            <div className="text-sm text-slate-400">
              Welcome, {user.personaname}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <MarketplaceView currentUser={user} />
      </main>
    </div>
  )
}
