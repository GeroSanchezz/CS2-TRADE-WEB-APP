'use client'

import { useState, useEffect } from 'react'
import { SteamUser, InventoryItem, SelectedItem } from '@/lib/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ItemSelector } from '@/components/item-selector'
import { SelectedItemsList } from '@/components/selected-items-list'
import { ArrowRight, Save } from 'lucide-react'

interface TradeCreatorProps {
  user: SteamUser
}

export function TradeCreator({ user }: TradeCreatorProps) {
  const [userInventory, setUserInventory] = useState<InventoryItem[]>([])
  const [offeringItems, setOfferingItems] = useState<SelectedItem[]>([])
  const [wantingItems, setWantingItems] = useState<SelectedItem[]>([])
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Cargar inventario del usuario
  useEffect(() => {
    const fetchInventory = async () => {
      try {
        const response = await fetch('/api/inventory')
        if (response.ok) {
          const data = await response.json()
          setUserInventory(data.items || [])
        }
      } catch (error) {
        console.error('Error loading inventory:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchInventory()
  }, [])

  const handleSaveTrade = async () => {
    if (offeringItems.length === 0 || wantingItems.length === 0) {
      alert('Please select at least one item to offer and one item you want')
      return
    }

    setSaving(true)
    try {
      const response = await fetch('/api/trades', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          offeringItems,
          wantingItems,
          description: description.trim() || undefined
        }),
      })

      if (response.ok) {
        alert('Trade offer created successfully!')
        // Redirect to trades list or inventory
        window.location.href = '/inventory'
      } else {
        const error = await response.json()
        alert(`Error: ${error.error || 'Failed to create trade'}`)
      }
    } catch (error) {
      console.error('Error saving trade:', error)
      alert('Failed to save trade offer')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-slate-400">Loading your inventory...</div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Trade Overview */}
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white">Trade Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
            {/* What you're offering */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">You're Offering</h3>
              <SelectedItemsList 
                items={offeringItems}
                onRemove={(id) => setOfferingItems(items => items.filter(item => item.id !== id))}
                emptyMessage="Select items from your inventory"
              />
            </div>

            {/* Arrow */}
            <div className="flex justify-center">
              <ArrowRight className="w-8 h-8 text-slate-400" />
            </div>

            {/* What you want */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">You Want</h3>
              <SelectedItemsList 
                items={wantingItems}
                onRemove={(id) => setWantingItems(items => items.filter(item => item.id !== id))}
                emptyMessage="Select items you're looking for"
              />
            </div>
          </div>

          {/* Description */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Description (Optional)
            </label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add any additional details about your trade..."
              className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
              rows={3}
            />
          </div>

          {/* Save Button */}
          <div className="mt-6 flex justify-end">
            <Button
              onClick={handleSaveTrade}
              disabled={saving || offeringItems.length === 0 || wantingItems.length === 0}
              className="bg-green-600 hover:bg-green-700"
            >
              <Save className="w-4 h-4 mr-2" />
              {saving ? 'Creating Trade...' : 'Create Trade Offer'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Item Selection */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Select from your inventory */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Select from Your Inventory</CardTitle>
          </CardHeader>
          <CardContent>
            <ItemSelector
              items={userInventory.map(item => ({
                id: item.assetid || `inventory_${item.name}_${Math.random()}`,
                name: item.name,
                image: item.image,
                type: 'inventory' as const,
                marketName: item.marketName,
                rarity: item.rarity,
                classid: item.classid,
                instanceid: item.instanceid,
                assetid: item.assetid,
                tradable: item.tradable,
                tradeLockExpiration: item.tradeLockExpiration,
              }))}
              selectedItems={offeringItems}
              onItemSelect={(item) => {
                if (!offeringItems.find(selected => selected.id === item.id)) {
                  setOfferingItems([...offeringItems, item])
                }
              }}
              searchPlaceholder="Search your items..."
            />
          </CardContent>
        </Card>

        {/* Select what you want */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Select What You Want</CardTitle>
          </CardHeader>
          <CardContent>
            <ItemSelector
              items={[]} // Will be populated by the component with CS2 items + special items
              selectedItems={wantingItems}
              onItemSelect={(item) => {
                if (!wantingItems.find(selected => selected.id === item.id)) {
                  setWantingItems([...wantingItems, item])
                }
              }}
              searchPlaceholder="Search CS2 items..."
              showSpecialItems={true}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
