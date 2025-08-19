'use client'

import { useState, useEffect } from 'react'
import { SelectedItem } from '@/lib/types'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { getAllAvailableItems, searchCS2Items, SPECIAL_ITEMS } from '@/lib/cs2-items'
import { Search, Plus, Clock } from 'lucide-react'
import Image from 'next/image'

interface ItemSelectorProps {
  items: SelectedItem[]
  selectedItems: SelectedItem[]
  onItemSelect: (item: SelectedItem) => void
  searchPlaceholder?: string
  showSpecialItems?: boolean
}

export function ItemSelector({ 
  items, 
  selectedItems, 
  onItemSelect, 
  searchPlaceholder = "Search items...",
  showSpecialItems = false 
}: ItemSelectorProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [availableItems, setAvailableItems] = useState<SelectedItem[]>([])
  const [filteredItems, setFilteredItems] = useState<SelectedItem[]>([])

  // Initialize available items
  useEffect(() => {
    if (showSpecialItems) {
      const cs2Items = searchCS2Items('').map(item => ({
        id: `cs2_${item.id}`,
        name: item.name,
        image: item.image,
        type: 'cs2_item' as const,
        marketName: item.market_name,
        rarity: item.rarity,
        tradable: true,
      }))

      const specialItems = SPECIAL_ITEMS.map(item => ({
        id: `special_${item.id}`,
        name: item.name,
        image: item.image,
        type: 'special' as const,
        tradable: true,
      }))

      setAvailableItems([...specialItems, ...cs2Items])
    } else {
      setAvailableItems(items)
    }
  }, [items, showSpecialItems])

  // Filter items based on search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredItems(availableItems)
    } else {
      const query = searchQuery.toLowerCase()
      const filtered = availableItems.filter(item =>
        item.name.toLowerCase().includes(query) ||
        item.marketName?.toLowerCase().includes(query)
      )
      setFilteredItems(filtered)
    }
  }, [searchQuery, availableItems])

  const isItemSelected = (item: SelectedItem) => {
    return selectedItems.some(selected => selected.id === item.id)
  }

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={searchPlaceholder}
          className="pl-10 bg-slate-700 border-slate-600 text-white placeholder-slate-400"
        />
      </div>

      {/* Items Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-96 overflow-y-auto">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className={`relative bg-slate-700 rounded-lg p-2 border transition-all ${
              isItemSelected(item)
                ? 'border-green-500 bg-green-500/10 cursor-not-allowed'
                : 'border-slate-600 hover:border-slate-500 cursor-pointer'
            } ${
              !item.tradable ? 'opacity-70' : ''
            }`}
            onClick={() => !isItemSelected(item) && onItemSelect(item)}
          >
            <div className="aspect-square relative mb-2">
              <Image
                src={item.image || "/placeholder.svg"}
                alt={item.name}
                fill
                className="object-contain rounded"
                sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
              />
            </div>
            
            <div className="text-xs text-slate-300 text-center leading-tight mb-2">
              {item.name}
            </div>

            {item.rarity && (
              <div className="text-xs text-slate-500 text-center mb-2">
                {item.rarity}
              </div>
            )}

            {/* Add button for non-selected items */}
            {!isItemSelected(item) && (
              <Button
                size="sm"
                className="w-full h-6 text-xs bg-blue-600 hover:bg-blue-700"
                onClick={(e) => {
                  e.stopPropagation()
                  onItemSelect(item)
                }}
              >
                <Plus className="w-3 h-3 mr-1" />
                Add
              </Button>
            )}
            
            {/* Trade lock info */}
            {!item.tradable && item.tradeLockExpiration && (
                <div className="absolute top-1 right-1 bg-red-600/90 text-white text-[10px] font-bold rounded px-1.5 py-0.5 flex items-center gap-1 backdrop-blur-sm">
                    <Clock className="w-2.5 h-2.5" />
                    {(() => {
                        const now = new Date();
                        const expiration = new Date(item.tradeLockExpiration);
                        const diff = expiration.getTime() - now.getTime();
                        if (diff <= 0) return 'Locked';
                        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                        if (days > 0) return `${days}d ${hours}h`;
                        if (hours > 0) return `${hours}h`;
                        return '<1h';
                    })()}
                </div>
            )}

            {/* Selected indicator */}
            {isItemSelected(item) && (
              <div className="absolute top-1 right-1 bg-green-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                ✓
              </div>
            )}
          </div>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-8 text-slate-400">
          {searchQuery ? 'No items found matching your search' : 'No items available'}
        </div>
      )}
    </div>
  )
}
