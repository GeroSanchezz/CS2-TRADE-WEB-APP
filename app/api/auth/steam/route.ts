import { generateSteamAuthUrl } from '@/lib/openid'
import { NextRequest } from 'next/server'

/**
 * Inicia el proceso de autenticación con Steam OpenID
 */
export async function GET(request: NextRequest) {
  try {
    const baseUrl = process.env.NEXTAUTH_URL || `${request.nextUrl.protocol}//${request.nextUrl.host}`
    const returnUrl = `${baseUrl}/api/auth/steam/callback`
    
    const authUrl = generateSteamAuthUrl(returnUrl)
    
    return Response.redirect(authUrl)
  } catch (error) {
    console.error('Steam auth error:', error)
    return Response.json(
      { error: 'Authentication failed' },
      { status: 500 }
    )
  }
}
