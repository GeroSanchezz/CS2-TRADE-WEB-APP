'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Bug, Database, RefreshCw, AlertTriangle } from 'lucide-react'

export function DebugPanel() {
  const [isOpen, setIsOpen] = useState(false)
  const [testResults, setTestResults] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const runTests = async () => {
    setLoading(true)
    const results = {
      envVars: {
        supabaseUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
        supabaseKey: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        steamApiKey: !!process.env.STEAM_API_KEY,
      },
      apis: {
        inventory: { status: false, error: null },
        marketplace: { status: false, error: null },
        myTrades: { status: false, error: null },
        debugStats: { status: false, error: null }
      },
      stats: {
        totalUsers: 0,
        totalTrades: 0,
        activeTrades: 0,
        totalInventories: 0
      },
      connection: false
    }

    // Test debug stats API (includes connection test)
    try {
      const debugResponse = await fetch('/api/debug/stats')
      results.apis.debugStats.status = debugResponse.ok
      if (debugResponse.ok) {
        const debugData = await debugResponse.json()
        results.connection = debugData.connection
        results.stats = debugData.stats
      } else {
        const errorData = await debugResponse.json()
        results.apis.debugStats.error = errorData.error
      }
    } catch (e) {
      results.apis.debugStats.status = false
      results.apis.debugStats.error = 'Network error'
    }

    // Test other APIs
    try {
      const inventoryTest = await fetch('/api/inventory')
      results.apis.inventory.status = inventoryTest.status < 500
      if (!results.apis.inventory.status) {
        const errorData = await inventoryTest.json()
        results.apis.inventory.error = errorData.error
      }
    } catch (e) {
      results.apis.inventory.status = false
      results.apis.inventory.error = 'Network error'
    }

    try {
      const marketplaceTest = await fetch('/api/marketplace/trades')
      results.apis.marketplace.status = marketplaceTest.ok
      if (!results.apis.marketplace.status) {
        const errorData = await marketplaceTest.json()
        results.apis.marketplace.error = errorData.error
      }
    } catch (e) {
      results.apis.marketplace.status = false
      results.apis.marketplace.error = 'Network error'
    }

    try {
      const myTradesTest = await fetch('/api/trades/my-trades')
      results.apis.myTrades.status = myTradesTest.status < 500
      if (!results.apis.myTrades.status) {
        const errorData = await myTradesTest.json()
        results.apis.myTrades.error = errorData.error
      }
    } catch (e) {
      results.apis.myTrades.status = false
      results.apis.myTrades.error = 'Network error'
    }

    setTestResults(results)
    setLoading(false)
  }

  if (!isOpen) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          onClick={() => setIsOpen(true)}
          size="sm"
          variant="outline"
          className="border-orange-500 text-orange-400 hover:bg-orange-500/10"
        >
          <Bug className="w-4 h-4 mr-2" />
          Debug
        </Button>
      </div>
    )
  }

  const hasErrors = testResults && Object.values(testResults.apis).some((api: any) => api.error)
  const missingEnvVars = testResults && Object.values(testResults.envVars).some((val: any) => !val)

  return (
    <div className="fixed bottom-4 right-4 z-50 w-96 max-h-[80vh] overflow-y-auto">
      <Card className="bg-slate-800 border-slate-700">
        <CardHeader className="pb-3">
          <CardTitle className="text-white text-sm flex items-center justify-between">
            <span className="flex items-center">
              <Bug className="w-4 h-4 mr-2" />
              Debug Panel - Production Ready
            </span>
            <Button
              onClick={() => setIsOpen(false)}
              size="sm"
              variant="ghost"
              className="h-6 w-6 p-0 text-slate-400 hover:text-white"
            >
              ×
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Connection Status */}
          {testResults && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-300">Supabase Connection</span>
              <Badge 
                variant={testResults.connection ? "default" : "destructive"}
                className={testResults.connection ? "bg-green-600" : "bg-red-600"}
              >
                {testResults.connection ? (
                  <><Database className="w-3 h-3 mr-1" /> Connected</>
                ) : (
                  <><AlertTriangle className="w-3 h-3 mr-1" /> Failed</>
                )}
              </Badge>
            </div>
          )}

          {/* Environment Variables */}
          <div className="space-y-1">
            <div className="text-xs text-slate-400">Environment Variables:</div>
            {testResults && Object.entries(testResults.envVars).map(([key, value]: [string, any]) => (
              <div key={key} className="flex items-center justify-between text-xs">
                <span className="uppercase">{key.replace(/([A-Z])/g, '_$1')}</span>
                <Badge variant={value ? "default" : "destructive"} className="text-xs">
                  {value ? "✓" : "✗"}
                </Badge>
              </div>
            ))}
          </div>

          {/* API Tests */}
          {testResults && (
            <div className="space-y-1">
              <div className="text-xs text-slate-400">API Tests:</div>
              {Object.entries(testResults.apis).map(([key, api]: [string, any]) => (
                <div key={key} className="flex items-center justify-between text-xs">
                  <span>{key.charAt(0).toUpperCase() + key.slice(1)}</span>
                  <Badge variant={api.status ? "default" : "destructive"} className="text-xs">
                    {api.status ? "✓" : "✗"}
                  </Badge>
                </div>
              ))}
            </div>
          )}

          {/* Database Stats */}
          {testResults && testResults.connection && (
            <div className="space-y-1">
              <div className="text-xs text-slate-400">Database Stats:</div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex justify-between">
                  <span>Users:</span>
                  <Badge variant="secondary" className="text-xs">{testResults.stats.totalUsers}</Badge>
                </div>
                <div className="flex justify-between">
                  <span>Trades:</span>
                  <Badge variant="secondary" className="text-xs">{testResults.stats.totalTrades}</Badge>
                </div>
                <div className="flex justify-between">
                  <span>Active:</span>
                  <Badge variant="secondary" className="text-xs">{testResults.stats.activeTrades}</Badge>
                </div>
                <div className="flex justify-between">
                  <span>Inventories:</span>
                  <Badge variant="secondary" className="text-xs">{testResults.stats.totalInventories}</Badge>
                </div>
              </div>
            </div>
          )}

          {/* Errors */}
          {hasErrors && (
            <div className="space-y-1">
              <div className="text-xs text-slate-400">Errors:</div>
              {Object.entries(testResults.apis).map(([key, api]: [string, any]) => 
                api.error && (
                  <div key={key} className="text-xs text-red-400 bg-red-500/10 rounded p-1">
                    <strong>{key}:</strong> {api.error}
                  </div>
                )
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              onClick={runTests}
              disabled={loading}
              size="sm"
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-xs"
            >
              {loading ? (
                <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
              ) : (
                'Run Tests'
              )}
            </Button>
            <Button
              onClick={() => window.location.reload()}
              size="sm"
              variant="outline"
              className="border-slate-600 text-slate-300 hover:bg-slate-700 text-xs"
            >
              Reload
            </Button>
          </div>

          {/* Status Messages */}
          <div className="space-y-1">
            {missingEnvVars && (
              <div className="text-xs text-red-400 bg-red-500/10 rounded p-2">
                ❌ Missing environment variables! Check your .env file.
              </div>
            )}
            
            {testResults && testResults.connection ? (
              <div className="text-xs text-green-400 bg-green-500/10 rounded p-2">
                ✅ Connected to Supabase - Ready for production!
              </div>
            ) : testResults && !testResults.connection ? (
              <div className="text-xs text-red-400 bg-red-500/10 rounded p-2">
                ❌ Supabase connection failed - Check your configuration!
              </div>
            ) : (
              <div className="text-xs text-slate-400 bg-slate-700 rounded p-2">
                🔄 Click "Run Tests" to check system status
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
