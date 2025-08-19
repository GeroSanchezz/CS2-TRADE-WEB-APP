import { SteamUser } from './types'
import { ReadonlyRequestCookies } from 'next/dist/server/web/spec-extension/adapters/request-cookies'

/**
 * Obtiene la información del usuario desde las cookies
 */
export async function getUserFromCookie(
  cookies: ReadonlyRequestCookies
): Promise<SteamUser | null> {
  try {
    const userCookie = cookies.get('steam_user')
    
    if (!userCookie?.value) {
      return null
    }

    const user = JSON.parse(userCookie.value) as SteamUser
    return user
  } catch (error) {
    console.error('Error parsing user cookie:', error)
    return null
  }
}

/**
 * Valida si el usuario está autenticado
 */
export function isAuthenticated(cookies: ReadonlyRequestCookies): boolean {
  const userCookie = cookies.get('steam_user')
  return !!userCookie?.value
}

/**
 * Extrae el SteamID desde la URL de Steam OpenID
 */
export function extractSteamId(steamUrl: string): string | null {
  const match = steamUrl.match(/\/id\/(\d+)$/)
  return match ? match[1] : null
}

/**
 * Valida el formato del SteamID
 */
export function isValidSteamId(steamId: string): boolean {
  return /^\d{17}$/.test(steamId)
}
