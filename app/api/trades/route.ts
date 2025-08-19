import { getUserFromCookie } from '@/lib/auth'
import { createTrade, upsertUser } from '@/lib/database'
import { cookies } from 'next/headers'

/**
 * API route para crear una nueva oferta de intercambio
 */
export async function POST(request: Request) {
  try {
    const cookieStore = cookies()
    const user = await getUserFromCookie(cookieStore)
    
    if (!user) {
      return Response.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    console.log('Creating trade for user:', user.personaname, user.steamid)

    const { offeringItems, wantingItems, description, title } = await request.json()

    // Validaciones
    if (!offeringItems || !Array.isArray(offeringItems) || offeringItems.length === 0) {
      return Response.json(
        { error: 'Must offer at least one item' },
        { status: 400 }
      )
    }

    if (!wantingItems || !Array.isArray(wantingItems) || wantingItems.length === 0) {
      return Response.json(
        { error: 'Must specify at least one wanted item' },
        { status: 400 }
      )
    }

    // Asegurar que el usuario esté en la base de datos
    await upsertUser(user)

    // Crear el trade
    const tradeId = await createTrade(
      user.steamid,
      offeringItems,
      wantingItems,
      title || `Trade by ${user.personaname}`,
      description
    )

    return Response.json({
      success: true,
      tradeId,
      message: 'Trade created successfully'
    })
    
  } catch (error) {
    console.error('Create trade API error:', error)
    
    return Response.json(
      { 
        error: 'Failed to create trade offer',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
