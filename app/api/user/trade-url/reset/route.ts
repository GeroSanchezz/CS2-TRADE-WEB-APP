import { getUserFromCookie } from '@/lib/auth'
import { cookies } from 'next/headers'

/**
 * API route para resetear el Trade URL del usuario
 */
export async function POST() {
  try {
    const cookieStore = cookies()
    const user = await getUserFromCookie(cookieStore)
    
    if (!user) {
      return Response.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    // Remover Trade URL y token del usuario
    const updatedUser = {
      ...user,
      tradeUrl: undefined,
      tradeToken: undefined
    }

    // Actualizar la cookie sin el Trade URL
    cookieStore.set('steam_user', JSON.stringify(updatedUser), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 días
      path: '/'
    })

    return Response.json({
      success: true,
      message: 'Trade URL reset successfully'
    })
    
  } catch (error) {
    console.error('Trade URL reset error:', error)
    
    return Response.json(
      { 
        error: 'Failed to reset Trade URL',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
