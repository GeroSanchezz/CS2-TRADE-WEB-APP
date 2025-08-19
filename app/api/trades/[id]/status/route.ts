import { getUserFromCookie } from '@/lib/auth'
import { updateTradeStatus, isTradeOwner } from '@/lib/database'
import { cookies } from 'next/headers'
import { NextRequest } from 'next/server'

/**
 * API route para actualizar el estado de una oferta de intercambio
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const cookieStore = cookies()
    const user = await getUserFromCookie(cookieStore)
    
    if (!user) {
      return Response.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    const { status } = await request.json()
    const tradeId = params.id

    if (!['completed', 'cancelled'].includes(status)) {
      return Response.json(
        { error: 'Invalid status. Must be "completed" or "cancelled"' },
        { status: 400 }
      )
    }

    // Verificar que el usuario sea el propietario del trade
    const isOwner = await isTradeOwner(tradeId, user.steamid)
    if (!isOwner) {
      return Response.json(
        { error: 'You can only update your own trades' },
        { status: 403 }
      )
    }

    console.log('Updating trade status:', tradeId, status, 'by user:', user.personaname)

    await updateTradeStatus(tradeId, status)

    return Response.json({
      success: true,
      message: `Trade ${status} successfully`
    })
    
  } catch (error) {
    console.error('Update trade status API error:', error)
    
    return Response.json(
      { 
        error: 'Failed to update trade status',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
