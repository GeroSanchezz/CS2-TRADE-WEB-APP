import { verifySteamOpenId } from '@/lib/openid'
import { getSteamUserInfo } from '@/lib/steam'
import { NextRequest } from 'next/server'
import { cookies } from 'next/headers'

/**
 * Maneja el callback de Steam OpenID y establece la sesión
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    
    // Verificar la respuesta de Steam OpenID
    const steamId = await verifySteamOpenId(searchParams)
    
    if (!steamId) {
      return Response.redirect(new URL('/?error=auth_failed', request.url))
    }

    // Obtener información del usuario
    const userInfo = await getSteamUserInfo(steamId)
    
    if (!userInfo) {
      return Response.redirect(new URL('/?error=user_info_failed', request.url))
    }

    // Establecer cookie con información del usuario
    const cookieStore = cookies()
    cookieStore.set('steam_user', JSON.stringify(userInfo), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 días
      path: '/'
    })

    // Redirigir al inventario
    return Response.redirect(new URL('/inventory', request.url))
    
  } catch (error) {
    console.error('Steam callback error:', error)
    return Response.redirect(new URL('/?error=callback_failed', request.url))
  }
}
