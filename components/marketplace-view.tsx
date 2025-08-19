'use client'

import { useState, useEffect } from 'react'
import { SteamUser } from '@/lib/types'
import { DatabaseTrade } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { MarketplaceTradeCard } from '@/components/marketplace-trade-card'
import { Search, Loader2, Filter, TrendingUp } from 'lucide-react'

interface MarketplaceViewProps {
  currentUser: SteamUser
}

export function MarketplaceView({ currentUser }: MarketplaceViewProps) {
  const [trades, setTrades] = useState<DatabaseTrade[]>([])
  const [filteredTrades, setFilteredTrades] = useState<DatabaseTrade[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')

  const categories = [
    { id: 'all', name: 'All Trades', count: 0 },
    { id: 'knife', name: 'Knives', count: 0 },
    { id: 'gloves', name: 'Gloves', count: 0 },
    { id: 'weapon', name: 'Weapons', count: 0 },
    { id: 'special', name: 'Special', count: 0 }
  ]

  useEffect(() => {
    fetchTrades()
  }, [])

  useEffect(() => {
    filterTrades()
  }, [trades, searchQuery, selectedCategory])

  const fetchTrades = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/marketplace/trades')
      if (response.ok) {
        const data = await response.json()
        setTrades(data.trades || [])
      }
    } catch (error) {
      console.error('Error fetching trades:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterTrades = () => {
    let filtered = trades

    // Filtrar por búsqueda
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(trade => {
        const offeringMatch = trade.offering_items.some((item: any) =>
          item.name.toLowerCase().includes(query)
        )
        const wantingMatch = trade.wanting_items.some((item: any) =>
          item.name.toLowerCase().includes(query)
        )
        const titleMatch = trade.title?.toLowerCase().includes(query)
        const userMatch = trade.users?.persona_name.toLowerCase().includes(query)
        
        return offeringMatch || wantingMatch || titleMatch || userMatch
      })
    }

    // Filtrar por categoría
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(trade => {
        const hasCategory = trade.offering_items.some((item: any) => {
          const itemName = item.name.toLowerCase()
          switch (selectedCategory) {
            case 'knife':
              return itemName.includes('knife') || itemName.includes('karambit') || itemName.includes('bayonet')
            case 'gloves':
              return itemName.includes('gloves') || itemName.includes('wraps')
            case 'weapon':
              return itemName.includes('ak-47') || itemName.includes('m4a4') || itemName.includes('awp')
            case 'special':
              return item.type === 'special'
            default:
              return true
          }
        })
        return hasCategory
      })
    }

    // Excluir trades del usuario actual
    // filtered = filtered.filter(trade => trade.users?.steam_id !== currentUser.steamid)

    setFilteredTrades(filtered)
  }

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-2 text-slate-400">Loading marketplace...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-4">
            <div className="flex items-center">
              <TrendingUp className="w-8 h-8 text-green-400" />
              <div className="ml-3">
                <div className="text-2xl font-bold text-white">{trades.length}</div>
                <div className="text-sm text-slate-400">Active Trades</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-4">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold">K</span>
              </div>
              <div className="ml-3">
                <div className="text-2xl font-bold text-white">
                  {trades.filter(t => t.offering_items.some((i: any) => 
                    i.name.toLowerCase().includes('knife') || i.name.toLowerCase().includes('karambit')
                  )).length}
                </div>
                <div className="text-sm text-slate-400">Knives</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-4">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold">G</span>
              </div>
              <div className="ml-3">
                <div className="text-2xl font-bold text-white">
                  {trades.filter(t => t.offering_items.some((i: any) => 
                    i.name.toLowerCase().includes('gloves')
                  )).length}
                </div>
                <div className="text-sm text-slate-400">Gloves</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="p-4">
            <div className="flex items-center">
              <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold">W</span>
              </div>
              <div className="ml-3">
                <div className="text-2xl font-bold text-white">
                  {trades.filter(t => t.offering_items.some((i: any) => 
                    i.name.toLowerCase().includes('ak-47') || i.name.toLowerCase().includes('m4a4')
                  )).length}
                </div>
                <div className="text-sm text-slate-400">Weapons</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <Filter className="w-5 h-5 mr-2" />
            Search & Filter Trades
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
            <Input
              value={searchQuery}
              onChange={handleSearch}
              placeholder="Search by item name, user, or trade title..."
              className="pl-10 bg-slate-700 border-slate-600 text-white placeholder-slate-400"
            />
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category.id)}
                className={
                  selectedCategory === category.id
                    ? "bg-blue-600 hover:bg-blue-700"
                    : "border-slate-600 text-slate-300 hover:bg-slate-700"
                }
              >
                {category.name}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white">
          {selectedCategory === 'all' ? 'All Trades' : categories.find(c => c.id === selectedCategory)?.name}
        </h2>
        <Badge variant="secondary" className="bg-slate-700 text-slate-300">
          {filteredTrades.length} trade{filteredTrades.length !== 1 ? 's' : ''}
        </Badge>
      </div>

      {/* Trades Grid */}
      {filteredTrades.length === 0 ? (
        <Card className="bg-slate-800 border-slate-700">
          <CardContent className="py-12 text-center">
            <div className="text-slate-400 mb-2">No trades found</div>
            <div className="text-slate-500 text-sm">
              {searchQuery ? 'Try adjusting your search terms' : 'Check back later for new trades'}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredTrades.map((trade) => (
            <MarketplaceTradeCard
              key={trade.id}
              trade={trade}
              currentUser={currentUser}
            />
          ))}
        </div>
      )}
    </div>
  )
}
