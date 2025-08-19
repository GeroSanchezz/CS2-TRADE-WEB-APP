"use client"

import { useState, useEffect } from "react"
import type { SteamUser, TradeOffer } from "@/lib/types"
import type { DatabaseTrade } from "@/lib/database"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { TradeCard } from "@/components/trade-card"
import { Loader2, Plus } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

interface MyTradesListProps {
  user: SteamUser
}

export function MyTradesList({ user }: MyTradesListProps) {
  const [trades, setTrades] = useState<TradeOffer[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    const fetchMyTrades = async () => {
      setLoading(true)
      setError(null)
      try {
        const response = await fetch("/api/trades/my-trades")
        if (response.ok) {
          const data = await response.json()
          const mappedTrades: TradeOffer[] = (data.trades || []).map((t: DatabaseTrade) => ({
            id: t.id,
            createdBy: t.created_by,
            createdByName: t.users?.persona_name || "Unknown User",
            createdAt: t.created_at,
            status: t.status,
            offeringItems: t.offering_items || [],
            wantingItems: t.wanting_items || [],
            description: t.description,
          }))
          setTrades(mappedTrades)
        } else {
          const errorData = await response.json()
          setError(errorData.error || "Failed to load trades")
        }
      } catch (err) {
        setError("Failed to load trades")
        console.error("Error loading trades:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchMyTrades()
  }, [])

  const handleTradeUpdate = (tradeId: string, newStatus: "completed" | "cancelled") => {
    setTrades(
      (prevTrades) =>
        prevTrades
          .map((trade) => (trade.id === tradeId ? { ...trade, status: newStatus } : trade))
          .filter((trade) => trade.status === "active"), // Remove non-active trades from view
    )
  }

  const handleTradeDelete = (tradeId: string) => {
    setTrades((prevTrades) => prevTrades.filter((trade) => trade.id !== tradeId))
  }

  const handleTradeEdit = (tradeId: string) => {
    // Redirect to edit page
    router.push(`/trade/edit/${tradeId}`)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-2 text-slate-400">Loading your trades...</span>
      </div>
    )
  }

  if (error) {
    return (
      <Card className="bg-slate-800 border-slate-700">
        <CardContent className="py-8 text-center">
          <div className="text-red-400 mb-2">Error loading trades</div>
          <div className="text-slate-500 text-sm">{error}</div>
        </CardContent>
      </Card>
    )
  }

  const activeTrades = trades.filter((trade) => trade.status === "active")

  if (activeTrades.length === 0) {
    return (
      <Card className="bg-slate-800 border-slate-700">
        <CardContent className="py-12 text-center">
          <div className="text-slate-400 mb-4">You don't have any active trades yet</div>
          <Link href="/trade/new">
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Trade
            </Button>
          </Link>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center justify-between">
            <span>Trade Summary</span>
            <Badge variant="secondary" className="bg-blue-600 text-white">
              {activeTrades.length} Active
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-white">{activeTrades.length}</div>
              <div className="text-sm text-slate-400">Active Trades</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white">
                {activeTrades.reduce((sum, trade) => sum + (trade.offeringItems?.length || 0), 0)}
              </div>
              <div className="text-sm text-slate-400">Items Offered</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white">
                {activeTrades.reduce((sum, trade) => sum + (trade.wantingItems?.length || 0), 0)}
              </div>
              <div className="text-sm text-slate-400">Items Wanted</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Trades List */}
      <div className="space-y-4">
        {activeTrades.map((trade) => (
          <TradeCard
            key={trade.id}
            trade={trade}
            currentUser={user}
            onTradeUpdate={handleTradeUpdate}
            onTradeDelete={handleTradeDelete}
            onTradeEdit={handleTradeEdit}
            showActions={true}
          />
        ))}
      </div>
    </div>
  )
}
