import { getUserFromCookie } from '@/lib/auth'
import { checkInventoryAccess } from '@/lib/steam'
import { cookies } from 'next/headers'

/**
 * API route para probar el acceso al inventario sin obtener todos los items
 */
export async function GET() {
  try {
    const cookieStore = cookies()
    const user = await getUserFromCookie(cookieStore)
    
    if (!user) {
      return Response.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    console.log('Testing inventory access for:', user.steamid)
    
    const accessCheck = await checkInventoryAccess(user.steamid)
    
    return Response.json({
      success: true,
      steamId: user.steamid,
      personaname: user.personaname,
      hasTradeToken: !!user.tradeToken,
      accessCheck,
      recommendations: {
        canAccessPublic: accessCheck.isPublic,
        needsTradeUrl: accessCheck.needsToken && !user.tradeToken,
        readyToFetch: accessCheck.isPublic || !!user.tradeToken
      }
    })
    
  } catch (error) {
    console.error('Test inventory error:', error)
    
    return Response.json(
      { 
        error: 'Failed to test inventory access',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
