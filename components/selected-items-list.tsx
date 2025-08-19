'use client'

import { SelectedItem } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { X } from 'lucide-react'
import Image from 'next/image'

interface SelectedItemsListProps {
  items: SelectedItem[]
  onRemove: (id: string) => void
  emptyMessage: string
}

export function SelectedItemsList({ items, onRemove, emptyMessage }: SelectedItemsListProps) {
  if (items.length === 0) {
    return (
      <div className="border-2 border-dashed border-slate-600 rounded-lg p-8 text-center">
        <div className="text-slate-400">{emptyMessage}</div>
      </div>
    )
  }

  return (
    <div className="space-y-2 max-h-64 overflow-y-auto">
      {items.map((item) => (
        <div
          key={item.id}
          className="flex items-center gap-3 bg-slate-700 rounded-lg p-3 border border-slate-600"
        >
          <div className="w-12 h-12 relative flex-shrink-0">
            <Image
              src={item.image || "/placeholder.svg"}
              alt={item.name}
              fill
              className="object-contain rounded"
              sizes="48px"
            />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-white truncate">
              {item.name}
            </div>
            {item.rarity && (
              <div className="text-xs text-slate-400">
                {item.rarity}
              </div>
            )}
          </div>

          <Button
            size="sm"
            variant="outline"
            className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white flex-shrink-0"
            onClick={() => onRemove(item.id)}
          >
            <X className="w-3 h-3" />
          </Button>
        </div>
      ))}
    </div>
  )
}
