'use client'

import { Button } from '@/components/ui/button'
import { useState } from 'react'

export function UpdateTradeUrlButton() {
  const [loading, setLoading] = useState(false)

  const handleUpdate = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/user/trade-url/reset', {
        method: 'POST',
      })
      
      if (response.ok) {
        window.location.reload()
      }
    } catch (error) {
      console.error('Error updating trade URL:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      onClick={handleUpdate}
      variant="outline"
      size="sm"
      className="border-slate-600 text-slate-300 hover:bg-slate-700"
      disabled={loading}
    >
      {loading ? 'Updating...' : 'Update Trade URL'}
    </Button>
  )
}
