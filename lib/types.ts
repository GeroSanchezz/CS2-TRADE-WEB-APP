// Tipos para la aplicación Steam CS2 Inventory

export interface SteamUser {
  steamid: string
  personaname: string
  profileurl: string
  avatar: string
  avatarmedium: string
  avatarfull: string
  tradeUrl?: string // Nuevo campo para Steam Trade URL
  tradeToken?: string // Token extraído del Trade URL
}

export interface InventoryItem {
  name: string
  image: string
  marketName?: string
  type?: string
  rarity?: string
  classid?: string
  instanceid?: string
  assetid?: string // Add assetid
  tradable: boolean // Nuevo campo para indicar si el item es tradable
  tradeLockExpiration?: string // Nuevo campo para la fecha de expiración del bloqueo de trading
  tradeProtected?: boolean // Nuevo campo para items protegidos contra intercambios
}

export interface SteamInventoryResponse {
  assets?: Array<{
    classid: string
    instanceid: string
    amount: string
    assetid: string
  }>
  descriptions?: Array<{
    classid: string
    instanceid: string
    market_name: string
    name: string
    type: string
    icon_url: string
    icon_url_large?: string
    tradable: number
    descriptions?: Array<{
      type: string
      value: string
    }>
    tags?: Array<{
      category: string
      internal_name: string
      localized_tag_name: string
    }>
  }>
  success: number
  total_inventory_count?: number
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

// Nuevos tipos para el sistema de trading
export interface TradeOffer {
  id: string
  createdBy: string
  createdByName: string
  createdAt: string
  status: "active" | "completed" | "cancelled"
  offeringItems: SelectedItem[]
  wantingItems: SelectedItem[]
  description?: string
}

export interface SelectedItem {
  id: string
  name: string
  image: string
  type: "inventory" | "cs2_item" | "special"
  marketName?: string
  rarity?: string
  classid?: string
  instanceid?: string
  assetid?: string // Add assetid
  tradable?: boolean // Nuevo campo para indicar si el item es tradable
  tradeLockExpiration?: string // Nuevo campo para la fecha de expiración del bloqueo de trading
  tradeProtected?: boolean // Nuevo campo para items protegidos contra intercambios
}

export interface CS2Item {
  id: string
  name: string
  market_name: string
  image: string
  type: string
  rarity: string
  category: "weapon" | "knife" | "gloves" | "sticker" | "case" | "key" | "other"
  popular: boolean
}

export interface SpecialItem {
  id: string
  name: string
  image: string
  type: "special"
  category: "money" | "any_offer" | "any_knife" | "any_gloves" | "any_key"
}
