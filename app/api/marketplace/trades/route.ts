import { getAllActiveTrades } from '@/lib/database'

/**
 * API route para obtener todas las ofertas activas del marketplace
 */
export async function GET() {
  try {
    console.log('Fetching all active trades for marketplace')

    const trades = await getAllActiveTrades()

    return Response.json({
      success: true,
      trades,
      count: trades.length
    })
    
  } catch (error) {
    console.error('Marketplace trades API error:', error)
    
    return Response.json(
      { 
        error: 'Failed to fetch marketplace trades',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
