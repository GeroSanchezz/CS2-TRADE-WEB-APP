'use client'

import { useState } from 'react'
import { TradeUrlForm } from './trade-url-form'
import { useRouter } from 'next/navigation'

export function TradeUrlSetup() {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleTradeUrlSubmit = async (tradeUrl: string) => {
    setLoading(true)
    
    try {
      const response = await fetch('/api/user/trade-url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ tradeUrl }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to save Trade URL')
      }

      // Recargar la página para mostrar el inventario
      router.refresh()
    } catch (error) {
      throw error
    } finally {
      setLoading(false)
    }
  }

  return (
    <TradeUrlForm 
      onSubmit={handleTradeUrlSubmit}
      loading={loading}
    />
  )
}
