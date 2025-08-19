import { supabase, DatabaseUser, DatabaseInventory, DatabaseTrade } from './supabase'
import { SteamUser, InventoryItem, SelectedItem } from './types'

// Tipos para la base de datos
export interface DatabaseUser {
  id: string
  steam_id: string
  persona_name: string
  profile_url?: string
  avatar?: string
  avatar_medium?: string
  avatar_full?: string
  trade_url?: string
  trade_token?: string
  created_at: string
  updated_at: string
}

export interface DatabaseInventory {
  id: string
  user_id: string
  steam_id: string
  items: any[]
  items_count: number
  last_updated: string
  created_at: string
}

export interface DatabaseTrade {
  id: string
  created_by: string
  title?: string
  description?: string
  offering_items: any[]
  wanting_items: any[]
  status: 'active' | 'completed' | 'cancelled' | 'expired'
  created_at: string
  updated_at: string
  expires_at: string
  users?: DatabaseUser
}

/**
 * Crear o actualizar usuario en la base de datos
 */
export async function upsertUser(steamUser: SteamUser): Promise<DatabaseUser> {
  try {
    console.log('🔄 Upserting user:', steamUser.personaname, steamUser.steamid)
    
    const { data, error } = await supabase
      .from('users')
      .upsert({
        steam_id: steamUser.steamid,
        persona_name: steamUser.personaname,
        profile_url: steamUser.profileurl,
        avatar: steamUser.avatar,
        avatar_medium: steamUser.avatarmedium,
        avatar_full: steamUser.avatarfull,
        trade_url: steamUser.tradeUrl,
        trade_token: steamUser.tradeToken,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'steam_id'
      })
      .select()
      .single()

    if (error) {
      console.error('❌ Error upserting user:', error)
      throw new Error(`Failed to upsert user: ${error.message}`)
    }

    console.log('✅ User upserted successfully:', data.id)
    return data
  } catch (error) {
    console.error('❌ Error in upsertUser:', error)
    throw error
  }
}

/**
 * Obtener usuario por Steam ID
 */
export async function getUserBySteamId(steamId: string): Promise<DatabaseUser | null> {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('steam_id', steamId)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        // No rows returned
        return null
      }
      console.error('❌ Error getting user:', error)
      throw new Error(`Failed to get user: ${error.message}`)
    }

    return data
  } catch (error) {
    console.error('❌ Error in getUserBySteamId:', error)
    throw error
  }
}

/**
 * Guardar inventario en cache
 */
export async function saveInventoryCache(steamId: string, items: InventoryItem[]): Promise<void> {
  try {
    console.log('💾 Saving inventory cache for:', steamId, items.length, 'items')
    
    const user = await getUserBySteamId(steamId)
    if (!user) {
      throw new Error('User not found')
    }

    // Eliminar inventario anterior
    await supabase
      .from('user_inventories')
      .delete()
      .eq('steam_id', steamId)

    // Insertar nuevo inventario
    const { error } = await supabase
      .from('user_inventories')
      .insert({
        user_id: user.id,
        steam_id: steamId,
        items: items,
        items_count: items.length,
        last_updated: new Date().toISOString()
      })

    if (error) {
      console.error('❌ Error saving inventory cache:', error)
      throw new Error(`Failed to save inventory: ${error.message}`)
    }

    console.log('✅ Inventory saved successfully')
  } catch (error) {
    console.error('❌ Error in saveInventoryCache:', error)
    throw error
  }
}

/**
 * Obtener inventario desde cache
 */
export async function getInventoryCache(steamId: string): Promise<{ items: InventoryItem[], lastUpdated: string } | null> {
  try {
    console.log('📦 Getting inventory cache for:', steamId)
    
    const { data, error } = await supabase
      .from('user_inventories')
      .select('*')
      .eq('steam_id', steamId)
      .order('last_updated', { ascending: false })
      .limit(1)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        // No rows returned
        console.log('📦 No cached inventory found')
        return null
      }
      console.error('❌ Error getting inventory cache:', error)
      throw new Error(`Failed to get inventory: ${error.message}`)
    }

    console.log('✅ Retrieved cached inventory:', data.items_count, 'items')
    return {
      items: data.items as InventoryItem[],
      lastUpdated: data.last_updated
    }
  } catch (error) {
    console.error('❌ Error in getInventoryCache:', error)
    throw error
  }
}

/**
 * Crear nueva oferta de intercambio
 */
export async function createTrade(
  steamId: string,
  offeringItems: SelectedItem[],
  wantingItems: SelectedItem[],
  title?: string,
  description?: string
): Promise<string> {
  try {
    console.log('🔄 Creating trade for:', steamId)
    console.log('📦 Offering items:', offeringItems.length)
    console.log('🎯 Wanting items:', wantingItems.length)
    
    const user = await getUserBySteamId(steamId)
    if (!user) {
      throw new Error('User not found')
    }

    const { data, error } = await supabase
      .from('trades')
      .insert({
        created_by: user.id,
        title: title || `Trade by ${user.persona_name}`,
        description,
        offering_items: offeringItems,
        wanting_items: wantingItems,
        status: 'active'
      })
      .select()
      .single()

    if (error) {
      console.error('❌ Error creating trade:', error)
      throw new Error(`Failed to create trade: ${error.message}`)
    }

    console.log('✅ Trade created successfully:', data.id)
    return data.id
  } catch (error) {
    console.error('❌ Error in createTrade:', error)
    throw error
  }
}

/**
 * Obtener todas las ofertas activas
 */
export async function getAllActiveTrades(): Promise<DatabaseTrade[]> {
  try {
    console.log('📋 Getting all active trades')
    
    const { data, error } = await supabase
      .from('trades')
      .select(`
        *,
        users (
          steam_id,
          persona_name,
          avatar,
          trade_url,
          trade_token
        )
      `)
      .eq('status', 'active')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('❌ Error getting active trades:', error)
      throw new Error(`Failed to get trades: ${error.message}`)
    }

    console.log('✅ Retrieved active trades:', data.length)
    return data
  } catch (error) {
    console.error('❌ Error in getAllActiveTrades:', error)
    throw error
  }
}

/**
 * Obtener ofertas del usuario
 */
export async function getUserTrades(steamId: string): Promise<DatabaseTrade[]> {
  try {
    console.log('👤 Getting trades for user:', steamId)
    
    const user = await getUserBySteamId(steamId)
    if (!user) {
      throw new Error('User not found')
    }

    const { data, error } = await supabase
      .from('trades')
      .select(`
        *,
        users (
          steam_id,
          persona_name,
          avatar
        )
      `)
      .eq('created_by', user.id)
      .eq('status', 'active')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('❌ Error getting user trades:', error)
      throw new Error(`Failed to get user trades: ${error.message}`)
    }

    console.log('✅ Retrieved user trades:', data.length)
    return data
  } catch (error) {
    console.error('❌ Error in getUserTrades:', error)
    throw error
  }
}

/**
 * Buscar ofertas por items
 */
export async function searchTrades(query: string): Promise<DatabaseTrade[]> {
  try {
    console.log('🔍 Searching trades for:', query)
    
    const { data, error } = await supabase
      .from('trades')
      .select(`
        *,
        users (
          steam_id,
          persona_name,
          avatar,
          trade_url,
          trade_token
        )
      `)
      .eq('status', 'active')
      .or(`offering_items::text.ilike.%${query}%,wanting_items::text.ilike.%${query}%,title.ilike.%${query}%`)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('❌ Error searching trades:', error)
      throw new Error(`Failed to search trades: ${error.message}`)
    }

    console.log('✅ Search results:', data.length)
    return data
  } catch (error) {
    console.error('❌ Error in searchTrades:', error)
    throw error
  }
}

/**
 * Actualizar estado de oferta
 */
export async function updateTradeStatus(tradeId: string, status: 'completed' | 'cancelled'): Promise<void> {
  try {
    console.log('✏️ Updating trade status:', tradeId, status)
    
    const { error } = await supabase
      .from('trades')
      .update({ 
        status,
        updated_at: new Date().toISOString()
      })
      .eq('id', tradeId)

    if (error) {
      console.error('❌ Error updating trade status:', error)
      throw new Error(`Failed to update trade: ${error.message}`)
    }

    console.log('✅ Trade status updated successfully')
  } catch (error) {
    console.error('❌ Error in updateTradeStatus:', error)
    throw error
  }
}

/**
 * Verificar si un trade pertenece a un usuario
 */
export async function isTradeOwner(tradeId: string, steamId: string): Promise<boolean> {
  try {
    const user = await getUserBySteamId(steamId)
    if (!user) {
      return false
    }

    const { data, error } = await supabase
      .from('trades')
      .select('created_by')
      .eq('id', tradeId)
      .single()

    if (error) {
      console.error('❌ Error checking trade ownership:', error)
      return false
    }

    return data.created_by === user.id
  } catch (error) {
    console.error('❌ Error in isTradeOwner:', error)
    return false
  }
}

/**
 * Test de conexión a Supabase
 */
export async function testSupabaseConnection(): Promise<boolean> {
  try {
    const { testSupabaseConnection } = await import('./supabase')
    const result = await testSupabaseConnection()
    return result.connected && result.tablesExist
  } catch (error) {
    console.error('❌ Connection test failed:', error)
    return false
  }
}

/**
 * Obtener estadísticas de la base de datos
 */
export async function getDatabaseStats(): Promise<{
  totalUsers: number
  totalTrades: number
  activeTrades: number
  totalInventories: number
}> {
  try {
    const [usersResult, tradesResult, activeTradesResult, inventoriesResult] = await Promise.all([
      supabase.from('users').select('*', { count: 'exact', head: true }),
      supabase.from('trades').select('*', { count: 'exact', head: true }),
      supabase.from('trades').select('*', { count: 'exact', head: true }).eq('status', 'active'),
      supabase.from('user_inventories').select('*', { count: 'exact', head: true })
    ])

    return {
      totalUsers: usersResult.count || 0,
      totalTrades: tradesResult.count || 0,
      activeTrades: activeTradesResult.count || 0,
      totalInventories: inventoriesResult.count || 0
    }
  } catch (error) {
    console.error('❌ Error getting database stats:', error)
    return {
      totalUsers: 0,
      totalTrades: 0,
      activeTrades: 0,
      totalInventories: 0
    }
  }
}
