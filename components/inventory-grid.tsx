"use client"

import { useEffect, useState } from "react"
import type { InventoryItem } from "@/lib/types"
import { Loader2, AlertCircle, RefreshCw, Clock, Shield } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import Image from "next/image"

interface InventoryGridProps {
  steamId: string
}

interface InventoryResponse {
  success: boolean
  items?: InventoryItem[]
  count?: number
  method?: string
  error?: string
  details?: string
  needsTradeUrl?: boolean
  suggestion?: string
  fromCache?: boolean
  lastUpdated?: string
}

export function InventoryGrid({ steamId }: InventoryGridProps) {
  const [items, setItems] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [response, setResponse] = useState<InventoryResponse | null>(null)

  const fetchInventory = async (forceRefresh = false) => {
    const isRefresh = forceRefresh
    if (isRefresh) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }
    setError(null)

    try {
      const url = forceRefresh ? "/api/inventory?refresh=true" : "/api/inventory"
      const res = await fetch(url, {
        cache: "no-store",
      })

      const data: InventoryResponse = await res.json()
      setResponse(data)

      if (!res.ok) {
        throw new Error(data.details || data.error || "Failed to fetch inventory")
      }

      setItems(data.items || [])
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Unknown error"
      setError(errorMsg)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchInventory()
  }, [steamId])

  const handleRefresh = () => {
    fetchInventory(true)
  }

  const getLastUpdatedText = () => {
    if (!response?.lastUpdated) return ""

    const lastUpdated = new Date(response.lastUpdated)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - lastUpdated.getTime()) / (1000 * 60 * 60))

    if (diffInHours < 1) return "Updated less than an hour ago"
    if (diffInHours < 24) return `Updated ${diffInHours} hour${diffInHours > 1 ? "s" : ""} ago`

    const diffInDays = Math.floor(diffInHours / 24)
    return `Updated ${diffInDays} day${diffInDays > 1 ? "s" : ""} ago`
  }

  const getTradeProtectionText = (item: InventoryItem) => {
    if (!item.tradeLockExpiration) return ""

    const now = new Date()
    const expiration = new Date(item.tradeLockExpiration)
    const diff = expiration.getTime() - now.getTime()

    if (diff <= 0) return "Protection expired"

    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))

    if (days > 0) return `${days}d ${hours}h remaining`
    if (hours > 0) return `${hours}h remaining`
    return "< 1h remaining"
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        <span className="ml-2 text-slate-400">Loading inventory...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Alert className="border-red-500/20 bg-red-500/10">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-red-400">
            <div className="font-medium mb-2">Error loading inventory</div>
            <div className="text-sm">{error}</div>
            {response?.suggestion && <div className="text-sm mt-2 text-slate-300">{response.suggestion}</div>}
          </AlertDescription>
        </Alert>

        <div className="flex gap-3">
          <Button
            onClick={() => fetchInventory()}
            variant="outline"
            className="border-slate-600 text-slate-300 hover:bg-slate-700"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </Button>

          {response?.needsTradeUrl && (
            <Button onClick={() => window.location.reload()} className="bg-blue-600 hover:bg-blue-700">
              Update Trade URL
            </Button>
          )}
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-slate-400 mb-2">No items found</div>
        <div className="text-slate-500 text-sm mb-4">Your CS2 inventory appears to be empty</div>
        {response?.method && (
          <div className="text-xs text-slate-500">
            Accessed via: {response.method === "public" ? "Public inventory" : "Trade URL token"}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Info banner */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {response?.fromCache && (
            <Badge variant="secondary" className="bg-blue-600 text-white">
              <Clock className="w-3 h-3 mr-1" />
              Cached
            </Badge>
          )}
          {response?.method && (
            <Badge variant="secondary" className="bg-green-600 text-white">
              {response.method === "public" ? "Public" : "Private"}
            </Badge>
          )}
          {response?.lastUpdated && <span className="text-xs text-slate-400">{getLastUpdatedText()}</span>}
        </div>

        <Button
          onClick={handleRefresh}
          disabled={refreshing}
          variant="outline"
          size="sm"
          className="border-slate-600 text-slate-300 hover:bg-slate-700 bg-transparent"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      {/* Success message */}
      {(response?.fromCache || response?.method) && (
        <Alert className="border-green-500/20 bg-green-500/10">
          <AlertDescription className="text-green-400 text-sm">
            {response.fromCache
              ? `Loaded ${items.length} items from cache (${getLastUpdatedText().toLowerCase()})`
              : `Successfully loaded ${items.length} items via ${
                  response.method === "public" ? "public access" : "Trade URL token"
                }`}
          </AlertDescription>
        </Alert>
      )}

      {/* Items grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {items.map((item, index) => (
          <div
            key={`${item.assetid || index}-${item.name}`}
            className={`relative bg-slate-800 rounded-lg p-3 border border-slate-700 transition-colors ${
              item.tradable ? "hover:border-slate-600" : "opacity-75"
            }`}
          >
            <div className="aspect-square relative mb-2">
              <Image
                src={item.image || "/placeholder.svg"}
                alt={item.name}
                fill
                className="object-contain rounded"
                sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, (max-width: 1280px) 20vw, 16vw"
              />
            </div>
            <div className="text-xs text-slate-300 text-center leading-tight">{item.name}</div>
            {item.rarity && <div className="text-xs text-slate-500 text-center mt-1">{item.rarity}</div>}

            {/* Trade Protection Badge */}
            {item.tradeProtected && (
              <div className="absolute top-1 left-1 bg-orange-600/90 text-white text-[10px] font-bold rounded px-1.5 py-0.5 flex items-center gap-1 backdrop-blur-sm">
                <Shield className="w-2.5 h-2.5" />⇆
              </div>
            )}

            {/* Trade Lock Badge */}
            {!item.tradable && item.tradeLockExpiration && (
              <div className="absolute top-1 right-1 bg-red-600/90 text-white text-[10px] font-bold rounded px-1.5 py-0.5 flex items-center gap-1 backdrop-blur-sm">
                <Clock className="w-2.5 h-2.5" />
                {(() => {
                  const now = new Date()
                  const expiration = new Date(item.tradeLockExpiration)
                  const diff = expiration.getTime() - now.getTime()
                  if (diff <= 0) return "Unlocked"
                  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
                  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
                  if (days > 0) return `${days}d ${hours}h`
                  if (hours > 0) return `${hours}h`
                  return "<1h"
                })()}
              </div>
            )}

            {/* Trade Protection Tooltip */}
            {item.tradeProtected && item.tradeLockExpiration && (
              <div className="absolute bottom-0 left-0 right-0 bg-orange-600/90 text-white text-[9px] p-1 rounded-b-lg backdrop-blur-sm">
                <div className="text-center font-bold">Protected until:</div>
                <div className="text-center">{new Date(item.tradeLockExpiration).toLocaleDateString()}</div>
                <div className="text-center">{getTradeProtectionText(item)}</div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
