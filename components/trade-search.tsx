'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TradeOffer } from '@/lib/types'
import { TradeCard } from '@/components/trade-card'
import { Search, Loader2 } from 'lucide-react'

export function TradeSearch() {
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<TradeOffer[]>([])
  const [loading, setLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)

  const handleSearch = async () => {
    if (!searchQuery.trim()) return

    setLoading(true)
    setHasSearched(true)

    try {
      const response = await fetch(`/api/trades/search?q=${encodeURIComponent(searchQuery.trim())}`)
      if (response.ok) {
        const data = await response.json()
        setSearchResults(data.trades || [])
      } else {
        console.error('Search failed')
        setSearchResults([])
      }
    } catch (error) {
      console.error('Search error:', error)
      setSearchResults([])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <Card className="bg-slate-800/50 backdrop-blur-sm border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">Search for Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Search for items (e.g., M4A4 Nitro, AK-47 Redline, Karambit...)"
                className="pl-10 bg-slate-700 border-slate-600 text-white placeholder-slate-400"
                disabled={loading}
              />
            </div>
            <Button
              onClick={handleSearch}
              disabled={loading || !searchQuery.trim()}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
            </Button>
          </div>
          
          <div className="mt-4 text-sm text-slate-400">
            <p>Search for specific CS2 items to find users who are trading them.</p>
            <p className="mt-1">Examples: "AK-47", "Karambit Doppler", "Any Knife", "Real Money"</p>
          </div>
        </CardContent>
      </Card>

      {/* Search Results */}
      {hasSearched && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">
              Search Results for "{searchQuery}"
            </h2>
            <div className="text-sm text-slate-400">
              {searchResults.length} trade{searchResults.length !== 1 ? 's' : ''} found
            </div>
          </div>

          {loading ? (
            <Card className="bg-slate-800 border-slate-700">
              <CardContent className="py-8 text-center">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500 mx-auto mb-2" />
                <div className="text-slate-400">Searching for trades...</div>
              </CardContent>
            </Card>
          ) : searchResults.length === 0 ? (
            <Card className="bg-slate-800 border-slate-700">
              <CardContent className="py-8 text-center">
                <div className="text-slate-400 mb-2">No trades found</div>
                <div className="text-slate-500 text-sm">
                  Try searching for different items or check back later for new trades.
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {searchResults.map((trade) => (
                <TradeCard
                  key={trade.id}
                  trade={trade}
                  currentUser={{ steamid: '', personaname: '', profileurl: '', avatar: '', avatarmedium: '', avatarfull: '' }}
                  showActions={false}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
