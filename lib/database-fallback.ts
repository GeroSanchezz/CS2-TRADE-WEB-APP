import { SteamUser, InventoryItem, SelectedItem } from './types'

// Sistema de fallback en memoria cuando Supabase no está disponible
let memoryTrades: any[] = []
let memoryInventoryCache: Map<string, { items: InventoryItem[], lastUpdated: string }> = new Map()

/**
 * Crear trade en memoria (fallback)
 */
export async function createTradeInMemory(
  steamId: string,
  personaName: string,
  offeringItems: SelectedItem[],
  wantingItems: SelectedItem[],
  title?: string,
  description?: string
): Promise<string> {
  const tradeId = `trade_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  
  const newTrade = {
    id: tradeId,
    created_by: steamId, // Usar steamId directamente para compatibilidad
    title: title || `Trade by ${personaName}`,
    description,
    offering_items: offeringItems,
    wanting_items: wantingItems,
    status: 'active',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 días
    users: {
      steam_id: steamId,
      persona_name: personaName,
      avatar: '',
      trade_url: '',
      trade_token: ''
    }
  }
  
  memoryTrades.push(newTrade)
  console.log('✅ Created trade in memory:', tradeId, 'Total trades:', memoryTrades.length)
  
  return tradeId
}

/**
 * Obtener trades desde memoria
 */
export async function getTradesFromMemory(): Promise<any[]> {
  const activeTrades = memoryTrades.filter(trade => trade.status === 'active')
  console.log('📋 Getting trades from memory:', activeTrades.length, 'active of', memoryTrades.length, 'total')
  return activeTrades
}

/**
 * Obtener trades del usuario desde memoria
 */
export async function getUserTradesFromMemory(steamId: string): Promise<any[]> {
  const userTrades = memoryTrades.filter(trade => 
    trade.created_by === steamId && trade.status === 'active'
  )
  console.log('👤 Getting user trades from memory for', steamId, ':', userTrades.length, 'trades')
  return userTrades
}

/**
 * Buscar trades en memoria
 */
export async function searchTradesInMemory(query: string): Promise<any[]> {
  const searchTerm = query.toLowerCase()
  const matchingTrades = memoryTrades.filter(trade => {
    if (trade.status !== 'active') return false
    
    const offeringMatch = trade.offering_items.some((item: any) =>
      item.name.toLowerCase().includes(searchTerm)
    )
    const wantingMatch = trade.wanting_items.some((item: any) =>
      item.name.toLowerCase().includes(searchTerm)
    )
    const titleMatch = trade.title?.toLowerCase().includes(searchTerm)
    
    return offeringMatch || wantingMatch || titleMatch
  })
  
  console.log('🔍 Searching trades in memory for', query, ':', matchingTrades.length, 'matches')
  return matchingTrades
}

/**
 * Guardar inventario en memoria
 */
export async function saveInventoryInMemory(steamId: string, items: InventoryItem[]): Promise<boolean> {
  memoryInventoryCache.set(steamId, {
    items,
    lastUpdated: new Date().toISOString()
  })
  console.log('💾 Saved inventory in memory for:', steamId, items.length, 'items')
  return true
}

/**
 * Obtener inventario desde memoria
 */
export async function getInventoryFromMemory(steamId: string): Promise<{ items: InventoryItem[], lastUpdated: string } | null> {
  const cached = memoryInventoryCache.get(steamId)
  if (cached) {
    console.log('📦 Retrieved inventory from memory for:', steamId, cached.items.length, 'items')
  }
  return cached || null
}

/**
 * Actualizar estado de trade en memoria
 */
export async function updateTradeStatusInMemory(tradeId: string, status: 'completed' | 'cancelled'): Promise<boolean> {
  const tradeIndex = memoryTrades.findIndex(trade => trade.id === tradeId)
  if (tradeIndex !== -1) {
    memoryTrades[tradeIndex].status = status
    memoryTrades[tradeIndex].updated_at = new Date().toISOString()
    console.log('✏️ Updated trade status in memory:', tradeId, status)
    return true
  }
  console.log('❌ Trade not found in memory:', tradeId)
  return false
}

/**
 * Debug: Obtener estado de memoria
 */
export function getMemoryDebugInfo() {
  return {
    totalTrades: memoryTrades.length,
    activeTrades: memoryTrades.filter(t => t.status === 'active').length,
    inventoriesCached: memoryInventoryCache.size,
    trades: memoryTrades.map(t => ({
      id: t.id,
      title: t.title,
      status: t.status,
      created_by: t.created_by,
      created_at: t.created_at
    }))
  }
}
