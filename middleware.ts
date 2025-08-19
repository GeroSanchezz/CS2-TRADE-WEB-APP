import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { isAuthenticated } from '@/lib/auth'

/**
 * Middleware para proteger rutas que requieren autenticación
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Rutas protegidas que requieren autenticación
  const protectedRoutes = ['/inventory']
  
  // Verificar si la ruta actual está protegida
  const isProtectedRoute = protectedRoutes.some(route => 
    pathname.startsWith(route)
  )

  if (isProtectedRoute) {
    // Verificar autenticación usando cookies
    const authenticated = isAuthenticated(request.cookies)
    
    if (!authenticated) {
      // Redirigir a la página principal si no está autenticado
      const url = request.nextUrl.clone()
      url.pathname = '/'
      url.searchParams.set('error', 'auth_required')
      
      return NextResponse.redirect(url)
    }
  }

  return NextResponse.next()
}

// Configurar qué rutas debe procesar el middleware
export const config = {
  matcher: [
    /*
     * Coincidir con todas las rutas de solicitud excepto las que comienzan con:
     * - api (rutas API)
     * - _next/static (archivos estáticos)
     * - _next/image (archivos de optimización de imágenes)
     * - favicon.ico (favicon)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
