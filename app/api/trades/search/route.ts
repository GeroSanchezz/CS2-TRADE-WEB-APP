import { searchTrades } from '@/lib/database'
import { NextRequest } from 'next/server'

/**
 * API route para buscar ofertas de intercambio por items
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const query = searchParams.get('q')

    if (!query || !query.trim()) {
      return Response.json({
        success: true,
        trades: [],
        count: 0
      })
    }

    console.log('Searching trades with query:', query)

    const matchingTrades = await searchTrades(query.trim())

    return Response.json({
      success: true,
      trades: matchingTrades,
      count: matchingTrades.length,
      query: query.trim()
    })
    
  } catch (error) {
    console.error('Search trades API error:', error)
    
    return Response.json(
      { 
        error: 'Failed to search trades',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
