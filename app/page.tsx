import { TradeSearch } from '@/components/trade-search'
import { SteamLoginButton } from '@/components/steam-login-button'
import { getUserFromCookie } from '@/lib/auth'
import { cookies } from 'next/headers'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default async function HomePage() {
  const cookieStore = cookies()
  const user = await getUserFromCookie(cookieStore)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Header */}
      {user && (
        <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <h1 className="text-xl font-bold text-white">CS2 Trading Hub</h1>
              <div className="flex items-center gap-3">
                <span className="text-slate-300">Welcome, {user.personaname}</span>
                <Link href="/inventory">
                  <Button variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700">
                    My Inventory
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </header>
      )}

      <div className="flex items-center justify-center p-4" style={{ minHeight: user ? 'calc(100vh - 4rem)' : '100vh' }}>
        <div className="max-w-4xl w-full space-y-8 text-center">
          {!user ? (
            // Login Section
            <>
              <div className="space-y-4">
                <h1 className="text-4xl font-bold text-white">
                  CS2 Trading Hub
                </h1>
                <p className="text-slate-300 text-lg">
                  Connect your Steam account to view your Counter-Strike 2 inventory and create trade offers
                </p>
              </div>
              
              <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-8 border border-slate-700">
                <SteamLoginButton />
                
                <div className="mt-6 text-sm text-slate-400">
                  <p>Secure authentication through Steam OpenID</p>
                  <p className="mt-2">We only access your public inventory data</p>
                </div>
              </div>
            </>
          ) : (
            // Trade Search Section
            <>
              <div className="space-y-4">
                <h1 className="text-4xl font-bold text-white">
                  Find Your Perfect Trade
                </h1>
                <p className="text-slate-300 text-lg">
                  Search for specific CS2 items and find users who are trading them
                </p>
              </div>
              
              <TradeSearch />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
