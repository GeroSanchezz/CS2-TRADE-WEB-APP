import type { SteamInventoryResponse, InventoryItem, SteamUser } from "./types"

const STEAM_API_KEY = process.env.STEAM_API_KEY
const STEAM_BASE_URL = "https://api.steampowered.com"

/**
 * Extrae el token del Steam Trade URL
 */
export function extractTradeToken(tradeUrl: string): string | null {
  try {
    const url = new URL(tradeUrl)
    return url.searchParams.get("token")
  } catch (error) {
    console.error("Error parsing trade URL:", error)
    return null
  }
}

/**
 * Extrae el partner ID del Steam Trade URL
 */
export function extractPartnerId(tradeUrl: string): string | null {
  try {
    const url = new URL(tradeUrl)
    return url.searchParams.get("partner")
  } catch (error) {
    console.error("Error parsing trade URL:", error)
    return null
  }
}

/**
 * Convierte Partner ID a SteamID64
 */
export function partnerIdToSteamId64(partnerId: string): string {
  const steamId64 = BigInt(partnerId) + BigInt("76561197960265728")
  return steamId64.toString()
}

/**
 * Valida si el Steam Trade URL es válido
 */
export function isValidTradeUrl(tradeUrl: string): boolean {
  try {
    const url = new URL(tradeUrl)
    return (
      url.hostname === "steamcommunity.com" &&
      url.pathname.includes("/tradeoffer/new/") &&
      url.searchParams.has("partner") &&
      url.searchParams.has("token")
    )
  } catch {
    return false
  }
}

/**
 * Parsea la fecha de protección contra intercambios desde el texto de Steam
 */
function parseTradeProtectionDate(description: string): Date | null {
  try {
    // Buscar patrones de fecha en el texto de protección
    const patterns = [
      // Formato: "19 ago 2025 (7:00:00) GMT"
      /(\d{1,2})\s+(\w{3})\s+(\d{4})\s+$$(\d{1,2}):(\d{2}):(\d{2})$$\s+GMT/i,
      // Formato: "Aug 19, 2025 (7:00:00) GMT"
      /(\w{3})\s+(\d{1,2}),\s+(\d{4})\s+$$(\d{1,2}):(\d{2}):(\d{2})$$\s+GMT/i,
      // Formato ISO: "2025-08-19T07:00:00Z"
      /(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})Z/i,
    ]

    const monthMap: { [key: string]: number } = {
      ene: 0,
      jan: 0,
      feb: 1,
      mar: 2,
      abr: 3,
      apr: 3,
      may: 4,
      jun: 5,
      jul: 6,
      ago: 7,
      aug: 7,
      sep: 8,
      oct: 9,
      nov: 10,
      dic: 11,
      dec: 11,
    }

    for (const pattern of patterns) {
      const match = description.match(pattern)
      if (match) {
        if (pattern === patterns[0]) {
          // Formato español: "19 ago 2025 (7:00:00) GMT"
          const [, day, monthStr, year, hour, minute, second] = match
          const month = monthMap[monthStr.toLowerCase()]
          if (month !== undefined) {
            return new Date(
              Date.UTC(
                Number.parseInt(year),
                month,
                Number.parseInt(day),
                Number.parseInt(hour),
                Number.parseInt(minute),
                Number.parseInt(second),
              ),
            )
          }
        } else if (pattern === patterns[1]) {
          // Formato inglés: "Aug 19, 2025 (7:00:00) GMT"
          const [, monthStr, day, year, hour, minute, second] = match
          const month = monthMap[monthStr.toLowerCase()]
          if (month !== undefined) {
            return new Date(
              Date.UTC(
                Number.parseInt(year),
                month,
                Number.parseInt(day),
                Number.parseInt(hour),
                Number.parseInt(minute),
                Number.parseInt(second),
              ),
            )
          }
        } else if (pattern === patterns[2]) {
          // Formato ISO: "2025-08-19T07:00:00Z"
          const [, year, month, day, hour, minute, second] = match
          return new Date(
            Date.UTC(
              Number.parseInt(year),
              Number.parseInt(month) - 1,
              Number.parseInt(day),
              Number.parseInt(hour),
              Number.parseInt(minute),
              Number.parseInt(second),
            ),
          )
        }
      }
    }

    return null
  } catch (error) {
    console.error("Error parsing trade protection date:", error)
    return null
  }
}

/**
 * Determina si un item es intercambiable basado en sus etiquetas y descripciones
 */
function isItemTradable(description: any): {
  tradable: boolean
  tradeLockExpiration?: string
  tradeProtected?: boolean
} {
  // Verificar si Steam dice que es tradable
  const steamTradable = description.tradable === 1

  // Buscar en las descripciones HTML el texto de protección contra intercambios
  const descriptions = description.descriptions || []
  let tradeProtectionDate: Date | null = null
  let isTradeProtected = false

  for (const desc of descriptions) {
    const descText = desc.value || ""

    // Buscar texto de protección contra intercambios
    if (
      descText.includes("protegido contra intercambios") ||
      descText.includes("trade protected") ||
      descText.includes("Este artículo está protegido") ||
      descText.includes("This item is trade protected")
    ) {
      isTradeProtected = true
      const parsedDate = parseTradeProtectionDate(descText)
      if (parsedDate) {
        tradeProtectionDate = parsedDate
        break
      }
    }
  }

  // Si está protegido contra intercambios pero tiene fecha de expiración
  if (isTradeProtected && tradeProtectionDate) {
    return {
      tradable: false,
      tradeLockExpiration: tradeProtectionDate.toISOString(),
      tradeProtected: true,
    }
  }

  // Si está protegido pero no encontramos fecha, no es tradable
  if (isTradeProtected && !tradeProtectionDate) {
    return {
      tradable: false,
      tradeProtected: true,
    }
  }

  // Verificar etiquetas tradicionales
  const tags = description.tags || []
  for (const tag of tags) {
    const tagName = tag.localized_tag_name?.toLowerCase() || ""

    if (
      tagName.includes("no comerciable") ||
      tagName.includes("no intercambiable") ||
      tagName.includes("not tradable") ||
      tagName.includes("not marketable")
    ) {
      // Verificar si tiene fecha de desbloqueo en la etiqueta
      if (tagName.includes("comerciable luego del") || tagName.includes("tradable after")) {
        const dateMatch = tagName.match(/(\d{1,2}\/\d{1,2}\/\d{4}|\d{4}-\d{2}-\d{2})/)
        if (dateMatch) {
          try {
            const unlockDate = new Date(dateMatch[0])
            return {
              tradable: false,
              tradeLockExpiration: unlockDate.toISOString(),
            }
          } catch (e) {
            return { tradable: false }
          }
        }
      }
      return { tradable: false }
    }
  }

  // Si no encontramos restricciones, usar el valor de Steam
  return { tradable: steamTradable }
}

/**
 * Intenta obtener el inventario usando diferentes métodos
 */
async function fetchInventoryWithFallback(steamId: string, tradeToken?: string): Promise<SteamInventoryResponse> {
  const methods = [
    // Método 1: URL tradicional con token
    () => {
      if (!tradeToken) throw new Error("No token available")
      return `https://steamcommunity.com/inventory/${steamId}/730/2?l=english&count=5000&token=${tradeToken}`
    },

    // Método 2: URL sin count parameter
    () => {
      if (!tradeToken) throw new Error("No token available")
      return `https://steamcommunity.com/inventory/${steamId}/730/2?l=english&token=${tradeToken}`
    },

    // Método 3: URL con diferentes parámetros
    () => {
      if (!tradeToken) throw new Error("No token available")
      return `https://steamcommunity.com/inventory/${steamId}/730/2?l=english&count=2000&token=${tradeToken}`
    },

    // Método 4: Inventario público sin token
    () => `https://steamcommunity.com/inventory/${steamId}/730/2?l=english&count=5000`,

    // Método 5: Formato alternativo
    () => {
      if (!tradeToken) throw new Error("No token available")
      return `https://steamcommunity.com/profiles/${steamId}/inventory/json/730/2?l=english&token=${tradeToken}`
    },
  ]

  let lastError: Error | null = null

  for (let i = 0; i < methods.length; i++) {
    try {
      const url = methods[i]()
      console.log(`Trying method ${i + 1}: ${url}`)

      const response = await fetch(url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          Accept: "application/json, text/plain, */*",
          "Accept-Language": "en-US,en;q=0.9",
          "Cache-Control": "no-cache",
          Pragma: "no-cache",
          Referer: "https://steamcommunity.com/",
          Origin: "https://steamcommunity.com",
        },
        cache: "no-store",
      })

      if (response.ok) {
        const text = await response.text()
        try {
          const data = JSON.parse(text)
          if (data.success !== false) {
            console.log(`Method ${i + 1} succeeded!`)
            return data
          }
        } catch (parseError) {
          console.log(`Method ${i + 1} JSON parse error:`, parseError)
        }
      }

      lastError = new Error(`Method ${i + 1} failed with status ${response.status}`)
    } catch (error) {
      console.log(`Method ${i + 1} error:`, error)
      lastError = error instanceof Error ? error : new Error(`Method ${i + 1} failed`)
      continue
    }
  }

  throw lastError || new Error("All inventory fetch methods failed")
}

/**
 * Obtiene el inventario de CS2 del usuario desde Steam
 */
export async function getSteamInventory(steamId: string, tradeToken?: string): Promise<InventoryItem[]> {
  try {
    console.log("Fetching inventory for SteamID:", steamId, "with token:", tradeToken ? "YES" : "NO")

    const data = await fetchInventoryWithFallback(steamId, tradeToken)

    console.log("Final response data:", {
      success: data.success,
      assetsCount: data.assets?.length || 0,
      descriptionsCount: data.descriptions?.length || 0,
      totalInventoryCount: data.total_inventory_count,
    })

    if (!data.success) {
      throw new Error("Steam returned success: false. Your inventory might be private or empty.")
    }

    if (!data.descriptions || !data.assets) {
      console.log("No items found in inventory - empty or private")
      return []
    }

    // Crear un mapa de descriptions por classid + instanceid
    const descriptionMap = new Map<string, any>()
    data.descriptions.forEach((desc) => {
      const key = `${desc.classid}_${desc.instanceid}`
      descriptionMap.set(key, desc)
    })

    // Mapear los assets con sus descriptions
    const items: InventoryItem[] = []

    data.assets.forEach((asset) => {
      const key = `${asset.classid}_${asset.instanceid}`
      const description = descriptionMap.get(key)

      if (description) {
        // Filtrar items que nunca son intercambiables (Music Kits, Collectibles, etc.)
        const itemType = description.type || ""
        if (itemType.includes("Music Kit") || itemType.includes("Collectible")) {
          return
        }

        // Determinar si es intercambiable usando las etiquetas y descripciones
        const tradableInfo = isItemTradable(description)

        // Mostrar todos los items, incluso los protegidos contra intercambios
        items.push({
          name: description.market_name || description.name,
          image: `https://community.cloudflare.steamstatic.com/economy/image/${description.icon_url}`,
          marketName: description.market_name,
          type: itemType,
          rarity: description.tags?.find((tag: any) => tag.category === "Rarity")?.localized_tag_name,
          assetid: asset.assetid,
          classid: asset.classid,
          instanceid: asset.instanceid,
          tradable: tradableInfo.tradable,
          tradeLockExpiration: tradableInfo.tradeLockExpiration,
          tradeProtected: tradableInfo.tradeProtected,
        })
      }
    })

    console.log("Successfully mapped", items.length, "items (including trade protected)")
    return items
  } catch (error) {
    console.error("Error fetching Steam inventory:", error)
    throw error instanceof Error ? error : new Error("Failed to fetch inventory from Steam")
  }
}

/**
 * Obtiene información del usuario desde Steam API
 */
export async function getSteamUserInfo(steamId: string): Promise<SteamUser | null> {
  if (!STEAM_API_KEY) {
    throw new Error("Steam API key not configured")
  }

  try {
    const url = `${STEAM_BASE_URL}/ISteamUser/GetPlayerSummaries/v0002/?key=${STEAM_API_KEY}&steamids=${steamId}`

    const response = await fetch(url)

    if (!response.ok) {
      throw new Error(`Steam API error: ${response.status}`)
    }

    const data = await response.json()

    if (!data.response?.players?.length) {
      return null
    }

    const player = data.response.players[0]

    return {
      steamid: player.steamid,
      personaname: player.personaname,
      profileurl: player.profileurl,
      avatar: player.avatar,
      avatarmedium: player.avatarmedium,
      avatarfull: player.avatarfull,
    }
  } catch (error) {
    console.error("Error fetching Steam user info:", error)
    return null
  }
}

/**
 * Verifica si un inventario es público sin token
 */
export async function checkInventoryAccess(steamId: string): Promise<{
  isPublic: boolean
  needsToken: boolean
  error?: string
}> {
  try {
    const publicUrl = `https://steamcommunity.com/inventory/${steamId}/730/2?l=english&count=1`

    const response = await fetch(publicUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        Accept: "application/json",
      },
      cache: "no-store",
    })

    if (response.ok) {
      const data = await response.json()
      return {
        isPublic: data.success === 1,
        needsToken: false,
      }
    } else if (response.status === 403) {
      return {
        isPublic: false,
        needsToken: true,
        error: "Inventory is private",
      }
    } else {
      return {
        isPublic: false,
        needsToken: true,
        error: `HTTP ${response.status}`,
      }
    }
  } catch (error) {
    return {
      isPublic: false,
      needsToken: true,
      error: error instanceof Error ? error.message : "Unknown error",
    }
  }
}
