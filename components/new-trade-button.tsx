'use client'

import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { useRouter } from 'next/navigation'

export function NewTradeButton() {
  const router = useRouter()

  const handleNewTrade = () => {
    router.push('/trade/new')
  }

  return (
    <Button
      onClick={handleNewTrade}
      className="bg-green-600 hover:bg-green-700 text-white font-semibold"
    >
      <Plus className="w-4 h-4 mr-2" />
      New Trade
    </Button>
  )
}
