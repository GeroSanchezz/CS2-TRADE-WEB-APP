import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please check your .env file.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Tipos para la base de datos
export interface DatabaseUser {
  id: string
  steam_id: string
  persona_name: string
  profile_url?: string
  avatar?: string
  avatar_medium?: string
  avatar_full?: string
  trade_url?: string
  trade_token?: string
  created_at: string
  updated_at: string
}

export interface DatabaseInventory {
  id: string
  user_id: string
  steam_id: string
  items: any[]
  items_count: number
  last_updated: string
  created_at: string
}

export interface DatabaseTrade {
  id: string
  created_by: string
  title?: string
  description?: string
  offering_items: any[]
  wanting_items: any[]
  status: 'active' | 'completed' | 'cancelled' | 'expired'
  created_at: string
  updated_at: string
  expires_at: string
  users?: DatabaseUser
}

export interface DatabaseTradeInterest {
  id: string
  trade_id: string
  interested_user_id: string
  message?: string
  status: 'pending' | 'accepted' | 'declined'
  created_at: string
}

// Función para verificar la conexión y estructura de la base de datos
export async function testSupabaseConnection(): Promise<{
  connected: boolean
  tablesExist: boolean
  error?: string
}> {
  try {
    console.log('🔍 Testing Supabase connection...')
    
    // Test 1: Conexión básica
    const { data: connectionTest, error: connectionError } = await supabase
      .from('users')
      .select('count')
      .limit(1)
    
    if (connectionError) {
      console.error('❌ Connection test failed:', connectionError)
      return {
        connected: false,
        tablesExist: false,
        error: connectionError.message
      }
    }
    
    console.log('✅ Supabase connection successful')
    
    // Test 2: Verificar que todas las tablas existan
    const tables = ['users', 'user_inventories', 'trades', 'trade_interests']
    const tableTests = await Promise.all(
      tables.map(async (table) => {
        try {
          const { error } = await supabase
            .from(table)
            .select('*')
            .limit(1)
          return { table, exists: !error }
        } catch (e) {
          return { table, exists: false }
        }
      })
    )
    
    const allTablesExist = tableTests.every(test => test.exists)
    const missingTables = tableTests.filter(test => !test.exists).map(test => test.table)
    
    if (!allTablesExist) {
      console.error('❌ Missing tables:', missingTables)
      return {
        connected: true,
        tablesExist: false,
        error: `Missing tables: ${missingTables.join(', ')}`
      }
    }
    
    console.log('✅ All tables exist')
    
    return {
      connected: true,
      tablesExist: true
    }
    
  } catch (error) {
    console.error('❌ Supabase test failed:', error)
    return {
      connected: false,
      tablesExist: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}
