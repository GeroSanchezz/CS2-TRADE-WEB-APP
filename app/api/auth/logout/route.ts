import { cookies } from 'next/headers'

/**
 * Cierra la sesión del usuario eliminando las cookies
 */
export async function POST() {
  try {
    const cookieStore = cookies()
    
    // Eliminar la cookie del usuario
    cookieStore.delete('steam_user')
    
    return Response.json({ success: true })
  } catch (error) {
    console.error('Logout error:', error)
    return Response.json(
      { error: 'Logout failed' },
      { status: 500 }
    )
  }
}
