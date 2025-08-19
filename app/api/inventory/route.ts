import { getUserFromCookie } from '@/lib/auth'
import { getSteamInventory } from '@/lib/steam'
import { getInventoryCache, saveInventoryCache, upsertUser } from '@/lib/database'
import { cookies } from 'next/headers'
import { NextRequest } from 'next/server'

/**
 * API route para obtener el inventario de CS2 del usuario autenticado
 */
export async function GET(request: NextRequest) {
  try {
    const cookieStore = cookies()
    const user = await getUserFromCookie(cookieStore)
    
    if (!user) {
      return Response.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    // Verificar si se solicita refresh
    const searchParams = request.nextUrl.searchParams
    const forceRefresh = searchParams.get('refresh') === 'true'

    console.log('Fetching inventory for user:', {
      steamId: user.steamid,
      personaname: user.personaname,
      hasTradeToken: !!user.tradeToken,
      hasTradeUrl: !!user.tradeUrl,
      forceRefresh
    })

    // Asegurar que el usuario esté en la base de datos
    await upsertUser(user)

    // Si no es refresh, intentar obtener desde cache
    if (!forceRefresh) {
      try {
        const cachedInventory = await getInventoryCache(user.steamid)
        if (cachedInventory) {
          console.log('Using cached inventory:', cachedInventory.items.length, 'items')
          return Response.json({
            success: true,
            items: cachedInventory.items,
            count: cachedInventory.items.length,
            fromCache: true,
            lastUpdated: cachedInventory.lastUpdated,
            debug: {
              steamId: user.steamid,
              tokenPresent: !!user.tradeToken
            }
          })
        }
      } catch (cacheError) {
        console.log('Cache miss or error, fetching from Steam:', cacheError)
      }
    }

    // Obtener inventario desde Steam
    const items = await getSteamInventory(user.steamid, user.tradeToken)
    
    // Guardar en cache
    try {
      await saveInventoryCache(user.steamid, items)
    } catch (saveError) {
      console.error('Failed to save inventory cache:', saveError)
      // No fallar la request si no se puede guardar en cache
    }
    
    console.log('Successfully fetched and cached', items.length, 'items')
    
    return Response.json({
      success: true,
      items,
      count: items.length,
      fromCache: false,
      lastUpdated: new Date().toISOString(),
      hasTradeUrl: !!user.tradeToken,
      debug: {
        steamId: user.steamid,
        tokenPresent: !!user.tradeToken
      }
    })
    
  } catch (error) {
    console.error('Inventory API error:', error)
    
    return Response.json(
      { 
        error: 'Failed to fetch inventory',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
