import { getUserFromCookie } from '@/lib/auth'
import { isValidTradeUrl, extractTradeToken, extractPartnerId, partnerIdToSteamId64 } from '@/lib/steam'
import { cookies } from 'next/headers'

/**
 * API route para guardar/actualizar el Steam Trade URL del usuario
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

    const { tradeUrl } = await request.json()

    if (!tradeUrl || typeof tradeUrl !== 'string') {
      return Response.json(
        { error: 'Trade URL is required' },
        { status: 400 }
      )
    }

    // Validar el formato del Trade URL
    if (!isValidTradeUrl(tradeUrl)) {
      return Response.json(
        { error: 'Invalid Steam Trade URL format. Please make sure it includes both partner and token parameters.' },
        { status: 400 }
      )
    }

    // Extraer el token del Trade URL
    const tradeToken = extractTradeToken(tradeUrl)
    const partnerId = extractPartnerId(tradeUrl)
    
    if (!tradeToken || !partnerId) {
      return Response.json(
        { error: 'Could not extract token or partner ID from Trade URL' },
        { status: 400 }
      )
    }

    // Convertir Partner ID a SteamID64 para verificación
    const calculatedSteamId = partnerIdToSteamId64(partnerId)
    
    console.log('Trade URL validation:')
    console.log('- Original SteamID:', user.steamid)
    console.log('- Calculated SteamID:', calculatedSteamId)
    console.log('- Partner ID:', partnerId)
    console.log('- Token:', tradeToken)

    // Verificar que el Partner ID corresponda al SteamID del usuario
    if (calculatedSteamId !== user.steamid) {
      return Response.json(
        { error: 'Trade URL does not match your Steam account. Please make sure you are using your own Trade URL.' },
        { status: 400 }
      )
    }

    // Actualizar la información del usuario con el Trade URL y token
    const updatedUser = {
      ...user,
      tradeUrl,
      tradeToken
    }

    // Actualizar la cookie con la nueva información
    cookieStore.set('steam_user', JSON.stringify(updatedUser), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 días
      path: '/'
    })

    return Response.json({
      success: true,
      message: 'Trade URL saved successfully',
      debug: {
        partnerId,
        steamId: calculatedSteamId,
        tokenLength: tradeToken.length
      }
    })
    
  } catch (error) {
    console.error('Trade URL API error:', error)
    
    return Response.json(
      { 
        error: 'Failed to save Trade URL',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
