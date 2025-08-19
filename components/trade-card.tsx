"use client"

import type { TradeOffer, SteamUser } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, Check, Calendar, User, Edit, Trash2 } from "lucide-react"
import Image from "next/image"

interface TradeCardProps {
  trade: TradeOffer
  currentUser: SteamUser
  onTradeUpdate?: (tradeId: string, newStatus: "completed" | "cancelled") => void
  onTradeDelete?: (tradeId: string) => void
  onTradeEdit?: (tradeId: string) => void
  showActions?: boolean
}

export function TradeCard({
  trade,
  currentUser,
  onTradeUpdate,
  onTradeDelete,
  onTradeEdit,
  showActions = false,
}: TradeCardProps) {
  const isMyTrade = trade.createdBy === currentUser.steamid
  const createdDate = new Date(trade.createdAt).toLocaleDateString()

  const handleMarkCompleted = async () => {
    if (!onTradeUpdate) return

    try {
      const response = await fetch(`/api/trades/${trade.id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: "completed" }),
      })

      if (response.ok) {
        onTradeUpdate(trade.id, "completed")
      } else {
        alert("Failed to mark trade as completed")
      }
    } catch (error) {
      console.error("Error updating trade status:", error)
      alert("Failed to mark trade as completed")
    }
  }

  const handleDelete = async () => {
    if (!onTradeDelete) return

    if (!confirm("Are you sure you want to delete this trade? This action cannot be undone.")) {
      return
    }

    try {
      const response = await fetch(`/api/trades/${trade.id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        onTradeDelete(trade.id)
        alert("Trade deleted successfully")
      } else {
        const errorData = await response.json()
        alert(`Failed to delete trade: ${errorData.error || "Unknown error"}`)
      }
    } catch (error) {
      console.error("Error deleting trade:", error)
      alert("Failed to delete trade")
    }
  }

  const handleEdit = () => {
    if (onTradeEdit) {
      onTradeEdit(trade.id)
    }
  }

  return (
    <Card className="bg-slate-800 border-slate-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-white text-lg">Trade #{trade.id.slice(-8)}</CardTitle>
          <div className="flex items-center gap-2">
            <Badge
              variant={trade.status === "active" ? "default" : "secondary"}
              className={trade.status === "active" ? "bg-green-600 text-white" : "bg-slate-600 text-slate-300"}
            >
              {trade.status}
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm text-slate-400">
          <div className="flex items-center gap-1">
            <User className="w-4 h-4" />
            <span>{trade.createdByName}</span>
          </div>
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            <span>{createdDate}</span>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          {/* Offering Items */}
          <div className="space-y-3">
            <h4 className="font-semibold text-white">{isMyTrade ? "You're Offering" : "They're Offering"}</h4>
            <div className="space-y-2">
              {trade.offeringItems.map((item, index) => (
                <div key={`${item.id}-${index}`} className="flex items-center gap-3 bg-slate-700 rounded-lg p-2">
                  <div className="w-10 h-10 relative flex-shrink-0">
                    <Image
                      src={item.image || "/placeholder.svg"}
                      alt={item.name}
                      fill
                      className="object-contain rounded"
                      sizes="40px"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-white truncate">{item.name}</div>
                    {item.rarity && <div className="text-xs text-slate-400">{item.rarity}</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Arrow */}
          <div className="flex justify-center">
            <ArrowRight className="w-8 h-8 text-slate-400" />
          </div>

          {/* Wanting Items */}
          <div className="space-y-3">
            <h4 className="font-semibold text-white">{isMyTrade ? "You Want" : "They Want"}</h4>
            <div className="space-y-2">
              {trade.wantingItems.map((item, index) => (
                <div key={`${item.id}-${index}`} className="flex items-center gap-3 bg-slate-700 rounded-lg p-2">
                  <div className="w-10 h-10 relative flex-shrink-0">
                    <Image
                      src={item.image || "/placeholder.svg"}
                      alt={item.name}
                      fill
                      className="object-contain rounded"
                      sizes="40px"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-white truncate">{item.name}</div>
                    {item.rarity && <div className="text-xs text-slate-400">{item.rarity}</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Description */}
        {trade.description && (
          <div className="mt-4 p-3 bg-slate-700 rounded-lg">
            <div className="text-sm text-slate-300">{trade.description}</div>
          </div>
        )}

        {/* Actions - FORZAR RENDERIZADO */}
        {showActions && isMyTrade && trade.status === "active" && (
          <div className="mt-6 flex gap-2 justify-end flex-wrap border-t border-slate-600 pt-4">
            <Button
              variant="outline"
              size="sm"
              className="border-blue-500 text-blue-400 hover:bg-blue-500 hover:text-white bg-transparent min-w-[80px]"
              onClick={handleEdit}
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white bg-transparent min-w-[80px]"
              onClick={handleDelete}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </Button>
            <Button size="sm" className="bg-green-600 hover:bg-green-700 min-w-[120px]" onClick={handleMarkCompleted}>
              <Check className="w-4 h-4 mr-2" />
              Complete
            </Button>
          </div>
        )}

        {/* Debug info - TEMPORAL */}
        {showActions && (
          <div className="mt-2 text-xs text-slate-500 border border-slate-600 p-2 rounded">
            Debug: showActions={showActions.toString()}, isMyTrade={isMyTrade.toString()}, status={trade.status},
            createdBy={trade.createdBy}, currentUser={currentUser.steamid}
          </div>
        )}

        {/* Contact Info for other users' trades */}
        {!isMyTrade && (
          <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
            <div className="text-sm text-blue-400 mb-2">Interested in this trade?</div>
            <div className="text-xs text-slate-400">
              Contact {trade.createdByName} on Steam to discuss this trade offer.
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
