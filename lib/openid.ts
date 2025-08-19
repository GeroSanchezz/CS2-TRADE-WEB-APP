/**
 * Utilidades para Steam OpenID authentication
 */

const STEAM_OPENID_URL = 'https://steamcommunity.com/openid/login'

/**
 * Genera la URL de autenticación de Steam OpenID
 */
export function generateSteamAuthUrl(returnUrl: string): string {
  const params = new URLSearchParams({
    'openid.ns': 'http://specs.openid.net/auth/2.0',
    'openid.mode': 'checkid_setup',
    'openid.return_to': returnUrl,
    'openid.realm': returnUrl.split('/').slice(0, 3).join('/'),
    'openid.identity': 'http://specs.openid.net/auth/2.0/identifier_select',
    'openid.claimed_id': 'http://specs.openid.net/auth/2.0/identifier_select'
  })

  return `${STEAM_OPENID_URL}?${params.toString()}`
}

/**
 * Verifica la respuesta de Steam OpenID
 */
export async function verifySteamOpenId(params: URLSearchParams): Promise<string | null> {
  try {
    // Cambiar el mode a check_authentication para verificar
    const verifyParams = new URLSearchParams(params)
    verifyParams.set('openid.mode', 'check_authentication')

    const response = await fetch(STEAM_OPENID_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: verifyParams.toString()
    })

    const result = await response.text()
    
    if (!result.includes('is_valid:true')) {
      return null
    }

    // Extraer SteamID de la claimed_id
    const claimedId = params.get('openid.claimed_id')
    if (!claimedId) {
      return null
    }

    const steamIdMatch = claimedId.match(/\/id\/(\d+)$/)
    return steamIdMatch ? steamIdMatch[1] : null

  } catch (error) {
    console.error('Error verifying Steam OpenID:', error)
    return null
  }
}
