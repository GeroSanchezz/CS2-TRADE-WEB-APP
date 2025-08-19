'use client'

import { Button } from '@/components/ui/button'
import { FileText } from 'lucide-react'
import { useRouter } from 'next/navigation'

export function MyTradesButton() {
  const router = useRouter()

  const handleMyTrades = () => {
    router.push('/trades/my-trades')
  }

  return (
    <Button
      onClick={handleMyTrades}
      variant="outline"
      className="border-slate-600 text-slate-300 hover:bg-slate-700"
    >
      <FileText className="w-4 h-4 mr-2" />
      My Trades
    </Button>
  )
}
