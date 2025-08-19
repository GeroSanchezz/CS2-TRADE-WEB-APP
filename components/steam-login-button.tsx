'use client'

import { Button } from '@/components/ui/button'
import { ComputerIcon as Steam } from 'lucide-react'

export function SteamLoginButton() {
  const handleSteamLogin = () => {
    // Redirigir a la API route que maneja Steam OpenID
    window.location.href = '/api/auth/steam'
  }

  return (
    <Button 
      onClick={handleSteamLogin}
      size="lg"
      className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105"
    >
      <Steam className="w-5 h-5 mr-3" />
      Login with Steam
    </Button>
  )
}
