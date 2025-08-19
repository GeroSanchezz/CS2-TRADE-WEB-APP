import { InventoryGrid } from '@/components/inventory-grid'
import { LogoutButton } from '@/components/logout-button'
import { TradeUrlSetup } from '@/components/trade-url-setup'
import { UpdateTradeUrlButton } from '@/components/update-trade-url-button'
import { NewTradeButton } from '@/components/new-trade-button'
import { MyTradesButton } from '@/components/my-trades-button'
import { getUserFromCookie } from '@/lib/auth'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Store } from 'lucide-react'

export default async function InventoryPage() {
  const cookieStore = cookies()
  const user = await getUserFromCookie(cookieStore)
  
  if (!user) {
    redirect('/')
  }

  // Si no tiene Trade URL, mostrar el formulario
  const needsTradeUrl = !user.tradeToken && !user.tradeUrl

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-bold text-white">CS2 Inventory</h1>
              <div className="text-sm text-slate-400">
                Welcome, {user.personaname}
              </div>
            </div>
            <div className="flex items-center space-x-3">
              {!needsTradeUrl && (
                <>
                  <Link href="/marketplace">
                    <Button variant="outline" className="border-slate-600 text-slate-300 hover:bg-slate-700">
                      <Store className="w-4 h-4 mr-2" />
                      Marketplace
                    </Button>
                  </Link>
                  <MyTradesButton />
                  <NewTradeButton />
                </>
              )}
              <LogoutButton />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {needsTradeUrl ? (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-white mb-2">Setup Required</h2>
              <p className="text-slate-400">
                To view your CS2 inventory, we need your Steam Trade URL
              </p>
            </div>
            <TradeUrlSetup />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">Your CS2 Items</h2>
                <p className="text-slate-400">
                  Displaying items from your Counter-Strike 2 inventory
                </p>
              </div>
              
              {user.tradeUrl && <UpdateTradeUrlButton />}
            </div>
            
            <InventoryGrid steamId={user.steamid} />
          </div>
        )}
      </main>
    </div>
  )
}
