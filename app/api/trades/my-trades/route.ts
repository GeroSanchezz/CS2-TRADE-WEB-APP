import { getUserFromCookie } from '@/lib/auth'
import { getUserTrades } from '@/lib/database'
import { cookies } from 'next/headers'

/**
 * API route para obtener las ofertas de intercambio del usuario actual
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

    console.log('Fetching trades for user:', user.personaname, user.steamid)

    const userTrades = await getUserTrades(user.steamid)

    return Response.json({
      success: true,
      trades: userTrades,
      count: userTrades.length
    })
    
  } catch (error) {
    console.error('Get user trades API error:', error)
    
    return Response.json(
      { 
        error: 'Failed to fetch your trades',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
