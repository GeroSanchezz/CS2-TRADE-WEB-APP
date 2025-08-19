import { getDatabaseStats } from '@/lib/database'
import { testSupabaseConnection } from '@/lib/supabase'

/**
 * API route para obtener estadísticas de debug
 */
export async function GET() {
  try {
    const [stats, connectionTest] = await Promise.all([
      getDatabaseStats(),
      testSupabaseConnection()
    ])

    return Response.json({
      success: true,
      connection: connectionTest,
      stats,
      timestamp: new Date().toISOString(),
      environment: {
        supabaseUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
        supabaseKey: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        steamApiKey: !!process.env.STEAM_API_KEY,
      }
    })
    
  } catch (error) {
    console.error('Debug stats API error:', error)
    
    return Response.json(
      { 
        error: 'Failed to get debug stats',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
