'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ExternalLink, Info, CheckCircle } from 'lucide-react'

interface TradeUrlFormProps {
  onSubmit: (tradeUrl: string) => Promise<void>
  loading?: boolean
}

export function TradeUrlForm({ onSubmit, loading = false }: TradeUrlFormProps) {
  const [tradeUrl, setTradeUrl] = useState('')
  const [error, setError] = useState('')
  const [validationInfo, setValidationInfo] = useState<{
    isValid: boolean
    partnerId?: string
    token?: string
  }>({ isValid: false })

  const validateTradeUrl = (url: string) => {
    try {
      const urlObj = new URL(url)
      const partnerId = urlObj.searchParams.get('partner')
      const token = urlObj.searchParams.get('token')
      
      const isValid = (
        urlObj.hostname === 'steamcommunity.com' &&
        urlObj.pathname.includes('/tradeoffer/new/') &&
        partnerId &&
        token
      )

      setValidationInfo({
        isValid,
        partnerId: partnerId || undefined,
        token: token || undefined
      })

      return isValid
    } catch {
      setValidationInfo({ isValid: false })
      return false
    }
  }

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value
    setTradeUrl(url)
    setError('')
    
    if (url.trim()) {
      validateTradeUrl(url.trim())
    } else {
      setValidationInfo({ isValid: false })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!tradeUrl.trim()) {
      setError('Please enter your Steam Trade URL')
      return
    }

    if (!validateTradeUrl(tradeUrl.trim())) {
      setError('Please enter a valid Steam Trade URL with both partner and token parameters')
      return
    }

    try {
      await onSubmit(tradeUrl.trim())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save Trade URL')
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-white">
          <Info className="w-5 h-5" />
          Steam Trade URL Required
        </CardTitle>
        <CardDescription className="text-slate-300">
          To access your CS2 inventory, we need your Steam Trade URL. This allows us to view your private inventory securely.
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <Alert className="border-blue-500/20 bg-blue-500/10">
          <Info className="h-4 w-4" />
          <AlertDescription className="text-slate-300">
            <strong>How to get your Trade URL:</strong>
            <ol className="list-decimal list-inside mt-2 space-y-1 text-sm">
              <li>Go to your Steam Inventory</li>
              <li>Click "Trade Offers"</li>
              <li>Click "Who can send me Trade Offers?"</li>
              <li>Copy your Trade URL from there</li>
            </ol>
          </AlertDescription>
        </Alert>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="tradeUrl" className="block text-sm font-medium text-slate-300 mb-2">
              Steam Trade URL
            </label>
            <Input
              id="tradeUrl"
              type="url"
              value={tradeUrl}
              onChange={handleUrlChange}
              placeholder="https://steamcommunity.com/tradeoffer/new/?partner=123456789&token=abcdefgh"
              className="bg-slate-800 border-slate-600 text-white placeholder-slate-400"
              disabled={loading}
            />
            
            {/* Validation feedback */}
            {tradeUrl && (
              <div className="mt-2">
                {validationInfo.isValid ? (
                  <div className="flex items-center gap-2 text-green-400 text-sm">
                    <CheckCircle className="w-4 h-4" />
                    <span>Valid Trade URL detected</span>
                  </div>
                ) : (
                  <div className="text-red-400 text-sm">
                    Invalid Trade URL format
                  </div>
                )}
              </div>
            )}
          </div>

          {error && (
            <Alert className="border-red-500/20 bg-red-500/10">
              <AlertDescription className="text-red-400">
                {error}
              </AlertDescription>
            </Alert>
          )}

          <div className="flex gap-3">
            <Button
              type="submit"
              disabled={loading || !validationInfo.isValid}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Trade URL'}
            </Button>
            
            <Button
              type="button"
              variant="outline"
              className="border-slate-600 text-slate-300 hover:bg-slate-700"
              onClick={() => window.open('https://steamcommunity.com/my/tradeoffers/privacy', '_blank')}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Get Trade URL
            </Button>
          </div>
        </form>

        <div className="text-xs text-slate-400 space-y-1">
          <p>• Your Trade URL is stored securely and only used to access your inventory</p>
          <p>• We never initiate trades or access your account beyond viewing inventory</p>
          <p>• You can remove your Trade URL at any time</p>
        </div>
      </CardContent>
    </Card>
  )
}
