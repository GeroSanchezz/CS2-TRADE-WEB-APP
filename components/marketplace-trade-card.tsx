"use client"

import type { DatabaseTrade } from "@/lib/supabase"
import type { SteamUser, SelectedItem } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, ExternalLink, User, Calendar } from "lucide-react"
import Image from "next/image"

interface MarketplaceTradeCardProps {
  trade: DatabaseTrade
  currentUser: SteamUser
}

export function MarketplaceTradeCard({ trade, currentUser }: MarketplaceTradeCardProps) {
  const createdDate = new Date(trade.created_at).toLocaleDateString()
  const traderUser = trade.users

  const handleMakeOffer = () => {
    if (!traderUser?.trade_url) {
      alert("This user has not provided a trade URL. Cannot create Steam trade offer.")
      return
    }

    const partnerId = extractPartnerFromTradeUrl(traderUser.trade_url)
    const token = traderUser.trade_token

    if (!partnerId || !token) {
      alert("Could not extract partner ID or token from the trade URL.")
      return
    }

    // Prepara los asset IDs de los items que ofrece el otro usuario.
    const itemsToReceive = (trade.offering_items || [])
      .filter((item: SelectedItem) => item.type === "inventory" && item.assetid)
      .map((item: SelectedItem) => item.assetid)
      .join(",")

    let steamTradeUrl = `https://steamcommunity.com/tradeoffer/new/?partner=${partnerId}&token=${token}`

    // Añade los items a la URL si existen. Este es el método más compatible.
    if (itemsToReceive) {
      steamTradeUrl += `&items_to_receive=${itemsToReceive}`
    }

    console.log("Generated Steam Offer URL:", steamTradeUrl)

    window.open(steamTradeUrl, "_blank")
  }

  const extractPartnerFromTradeUrl = (tradeUrl: string): string => {
    try {
      const url = new URL(tradeUrl)
      return url.searchParams.get("partner") || ""
    } catch {
      return ""
    }
  }

  return (
    <Card className="bg-slate-800 border-slate-700 hover:border-slate-600 transition-colors">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-white text-lg truncate">
            {trade.title || `Trade by ${traderUser?.persona_name}`}
          </CardTitle>
          <Badge variant="default" className="bg-green-600 text-white">
            Active
          </Badge>
        </div>

        <div className="flex items-center gap-4 text-sm text-slate-400">
          <div className="flex items-center gap-1">
            <User className="w-4 h-4" />
            <span>{traderUser?.persona_name}</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            <span>{createdDate}</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Trade Items */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          {/* Offering Items */}
          <div className="space-y-2">
            <h4 className="font-semibold text-white text-sm">They're Offering</h4>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {(trade.offering_items || []).slice(0, 3).map((item: any, index: number) => (
                <div key={index} className="flex items-center gap-2 bg-slate-700 rounded p-2">
                  <div className="w-8 h-8 relative flex-shrink-0">
                    <Image
                      src={item.image || "/placeholder.svg"}
                      alt={item.name}
                      fill
                      className="object-contain rounded"
                      sizes="32px"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-white truncate">{item.name}</div>
                  </div>
                </div>
              ))}
              {trade.offering_items.length > 3 && (
                <div className="text-xs text-slate-400 text-center">+{trade.offering_items.length - 3} more items</div>
              )}
            </div>
          </div>

          {/* Arrow */}
          <div className="flex justify-center">
            <ArrowRight className="w-6 h-6 text-slate-400" />
          </div>

          {/* Wanting Items */}
          <div className="space-y-2">
            <h4 className="font-semibold text-white text-sm">They Want</h4>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {(trade.wanting_items || []).slice(0, 3).map((item: any, index: number) => (
                <div key={index} className="flex items-center gap-2 bg-slate-700 rounded p-2">
                  <div className="w-8 h-8 relative flex-shrink-0">
                    <Image
                      src={item.image || "/placeholder.svg"}
                      alt={item.name}
                      fill
                      className="object-contain rounded"
                      sizes="32px"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-white truncate">{item.name}</div>
                  </div>
                </div>
              ))}
              {trade.wanting_items.length > 3 && (
                <div className="text-xs text-slate-400 text-center">+{trade.wanting_items.length - 3} more items</div>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        {trade.description && (
          <div className="p-3 bg-slate-700 rounded-lg">
            <div className="text-sm text-slate-300">{trade.description}</div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button
            onClick={handleMakeOffer}
            className="flex-1 bg-green-600 hover:bg-green-700"
            disabled={!traderUser?.trade_url}
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            Make Steam Offer
          </Button>
        </div>

        {/* Trade URL Warning */}
        {!traderUser?.trade_url && (
          <div className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded p-2">
            ⚠️ This user hasn't provided a trade URL. Contact them directly.
          </div>
        )}
      </CardContent>
    </Card>
  )
}
