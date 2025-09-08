'use client' 

import React, { useState, useEffect } from 'react'
import { Shield, Target, AlertTriangle, TrendingUp, TrendingDown, Bell, X, Plus } from 'lucide-react'

interface RiskManagementProps {
  coinData: any
  selectedCoins: string[]
}

interface Alert {
  id: string
  coinId: string
  type: 'stop-loss' | 'take-profit' | 'price-alert'
  targetPrice: number
  currentPrice: number  
  percentage: number
  isActive: boolean
  createdAt: Date
  triggeredAt?: Date
}

interface Position {
  coinId: string
  entryPrice: number
  quantity: number
  stopLoss?: number
  takeProfit?: number
  currentValue: number
  pnl: number
  pnlPercentage: number
}

export default function RiskManagement({ coinData, selectedCoins }: RiskManagementProps) {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [positions, setPositions] = useState<Position[]>([])
  const [newAlert, setNewAlert] = useState({
    coinId: '',
    type: 'stop-loss' as 'stop-loss' | 'take-profit' | 'price-alert',
    targetPrice: 0,
    percentage: 0
  })
  const [showAddAlert, setShowAddAlert] = useState(false)
  const [triggeredAlerts, setTriggeredAlerts] = useState<Alert[]>([])

  useEffect(() => {
    checkAlerts()
    updatePositions()
  }, [coinData, alerts])

  const checkAlerts = () => {
    const triggered: Alert[] = []
    
    const updatedAlerts = alerts.map(alert => {
      const coin = coinData[alert.coinId]
      if (!coin || !alert.isActive) return alert

      const currentPrice = coin.prediction.current_price
      let shouldTrigger = false

      switch (alert.type) {
        case 'stop-loss':
          shouldTrigger = currentPrice <= alert.targetPrice
          break
        case 'take-profit':
          shouldTrigger = currentPrice >= alert.targetPrice
          break
        case 'price-alert':
          shouldTrigger = Math.abs(currentPrice - alert.targetPrice) / alert.targetPrice < 0.01 // Within 1%
          break
      }

      if (shouldTrigger && !alert.triggeredAt) {
        const triggeredAlert = {
          ...alert,
          triggeredAt: new Date(),
          isActive: false,
          currentPrice
        }
        triggered.push(triggeredAlert)
        
        // Show browser notification
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification(`${alert.type.toUpperCase()} Alert Triggered!`, {
            body: `${coin.coin.name} reached $${currentPrice.toFixed(4)}`,
            icon: '/crypto-icon.png'
          })
        }
        
        return triggeredAlert
      }

      return { ...alert, currentPrice }
    })

    setAlerts(updatedAlerts)
    if (triggered.length > 0) {
      setTriggeredAlerts(prev => [...prev, ...triggered])
    }
  }

  const updatePositions = () => {
    const updatedPositions = positions.map(position => {
      const coin = coinData[position.coinId]
      if (!coin) return position

      const currentPrice = coin.prediction.current_price
      const currentValue = position.quantity * currentPrice
      const pnl = currentValue - (position.quantity * position.entryPrice)
      const pnlPercentage = (pnl / (position.quantity * position.entryPrice)) * 100

      return {
        ...position,
        currentValue,
        pnl,
        pnlPercentage
      }
    })

    setPositions(updatedPositions)
  }

  const addAlert = () => {
    if (!newAlert.coinId || !newAlert.targetPrice) return

    const coin = coinData[newAlert.coinId]
    if (!coin) return

    const alert: Alert = {
      id: Date.now().toString(),
      coinId: newAlert.coinId,
      type: newAlert.type,
      targetPrice: newAlert.targetPrice,
      currentPrice: coin.prediction.current_price,
      percentage: newAlert.percentage,
      isActive: true,
      createdAt: new Date()
    }

    setAlerts(prev => [...prev, alert])
    setNewAlert({ coinId: '', type: 'stop-loss', targetPrice: 0, percentage: 0 })
    setShowAddAlert(false)
  }

  const removeAlert = (alertId: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== alertId))
  }

  const addPosition = (coinId: string) => {
    const coin = coinData[coinId]
    if (!coin) return

    const position: Position = {
      coinId,
      entryPrice: coin.prediction.current_price,
      quantity: 1000, // Default quantity
      currentValue: coin.prediction.current_price * 1000,
      pnl: 0,
      pnlPercentage: 0
    }

    setPositions(prev => [...prev, position])
  }

  const updatePosition = (coinId: string, updates: Partial<Position>) => {
    setPositions(prev => prev.map(pos => 
      pos.coinId === coinId ? { ...pos, ...updates } : pos
    ))
  }

  const removePosition = (coinId: string) => {
    setPositions(prev => prev.filter(pos => pos.coinId !== coinId))
  }

  const calculateOptimalStopLoss = (currentPrice: number, volatility: number) => {
    // ATR-based stop loss (2x volatility)
    return currentPrice * (1 - (volatility / 100) * 2)
  }

  const calculateOptimalTakeProfit = (currentPrice: number, volatility: number) => {
    // Risk-reward ratio of 2:1
    const stopLossDistance = (volatility / 100) * 2
    return currentPrice * (1 + stopLossDistance * 2)
  }

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'stop-loss': return 'text-red-600 bg-red-50'
      case 'take-profit': return 'text-green-600 bg-green-50'
      case 'price-alert': return 'text-blue-600 bg-blue-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  const getPnLColor = (pnl: number) => {
    return pnl >= 0 ? 'text-green-600' : 'text-red-600'
  }

  return (
    <div className="space-y-6">
      {/* Triggered Alerts Banner */}
      {triggeredAlerts.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <Bell className="w-5 h-5 text-yellow-600" />
            <h3 className="font-semibold text-yellow-800">Recent Alert Triggers</h3>
          </div>
          <div className="space-y-2">
            {triggeredAlerts.slice(-3).map(alert => {
              const coin = coinData[alert.coinId]
              return coin ? (
                <div key={alert.id} className="flex items-center justify-between text-sm">
                  <span>
                    {coin.coin.name} {alert.type} at ${alert.targetPrice.toFixed(4)}
                  </span>
                  <span className="text-gray-500">
                    {alert.triggeredAt?.toLocaleTimeString()}
                  </span>
                </div>
              ) : null
            })}
          </div>
        </div>
      )}

      {/* Active Alerts */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Shield className="w-5 h-5 text-blue-500" />
            <h3 className="text-lg font-semibold text-gray-900">Active Alerts</h3>
          </div>
          <button
            onClick={() => setShowAddAlert(true)}
            className="flex items-center space-x-1 px-3 py-1 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Alert</span>
          </button>
        </div>

        {alerts.filter(alert => alert.isActive).length === 0 ? (
          <p className="text-gray-500 text-center py-8">No active alerts. Add some to manage your risk!</p>
        ) : (
          <div className="space-y-3">
            {alerts.filter(alert => alert.isActive).map(alert => {
              const coin = coinData[alert.coinId]
              if (!coin) return null

              const distance = ((alert.targetPrice - alert.currentPrice) / alert.currentPrice) * 100

              return (
                <div key={alert.id} className={`p-3 rounded-lg border ${getAlertColor(alert.type)}`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center space-x-2">
                        {alert.type === 'stop-loss' && <TrendingDown className="w-4 h-4" />}
                        {alert.type === 'take-profit' && <TrendingUp className="w-4 h-4" />}
                        {alert.type === 'price-alert' && <Target className="w-4 h-4" />}
                        <span className="font-medium">{coin.coin.name}</span>
                      </div>
                      <div className="text-sm">
                        <span className="capitalize">{alert.type.replace('-', ' ')}</span>
                        <span className="mx-2">•</span>
                        <span>${alert.targetPrice.toFixed(4)}</span>
                        <span className="mx-2">•</span>
                        <span className={distance > 0 ? 'text-green-600' : 'text-red-600'}>
                          {distance > 0 ? '+' : ''}{distance.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => removeAlert(alert.id)}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Add Alert Modal */}
      {showAddAlert && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Add New Alert</h3>
              <button
                onClick={() => setShowAddAlert(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Coin</label>
                <select
                  value={newAlert.coinId}
                  onChange={(e) => setNewAlert(prev => ({ ...prev, coinId: e.target.value }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                >
                  <option value="">Select a coin</option>
                  {selectedCoins.map(coinId => {
                    const coin = coinData[coinId]
                    return coin ? (
                      <option key={coinId} value={coinId}>
                        {coin.coin.name} (${coin.prediction.current_price.toFixed(4)})
                      </option>
                    ) : null
                  })}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Alert Type</label>
                <select
                  value={newAlert.type}
                  onChange={(e) => setNewAlert(prev => ({ ...prev, type: e.target.value as any }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                >
                  <option value="stop-loss">Stop Loss</option>
                  <option value="take-profit">Take Profit</option>
                  <option value="price-alert">Price Alert</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Target Price</label>
                <input
                  type="number"
                  step="0.0001"
                  value={newAlert.targetPrice}
                  onChange={(e) => setNewAlert(prev => ({ ...prev, targetPrice: parseFloat(e.target.value) || 0 }))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  placeholder="0.0000"
                />
              </div>

              {newAlert.coinId && coinData[newAlert.coinId] && (
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="text-sm text-gray-600 mb-2">Smart Suggestions:</div>
                  <div className="space-y-1 text-sm">
                    <button
                      onClick={() => {
                        const coin = coinData[newAlert.coinId]
                        const optimal = calculateOptimalStopLoss(coin.prediction.current_price, coin.prediction.indicators.volatility)
                        setNewAlert(prev => ({ ...prev, targetPrice: optimal, type: 'stop-loss' }))
                      }}
                      className="block w-full text-left px-2 py-1 hover:bg-gray-100 rounded"
                    >
                      Optimal Stop Loss: ${calculateOptimalStopLoss(coinData[newAlert.coinId].prediction.current_price, coinData[newAlert.coinId].prediction.indicators.volatility).toFixed(4)}
                    </button>
                    <button
                      onClick={() => {
                        const coin = coinData[newAlert.coinId]
                        const optimal = calculateOptimalTakeProfit(coin.prediction.current_price, coin.prediction.indicators.volatility)
                        setNewAlert(prev => ({ ...prev, targetPrice: optimal, type: 'take-profit' }))
                      }}
                      className="block w-full text-left px-2 py-1 hover:bg-gray-100 rounded"
                    >
                      Optimal Take Profit: ${calculateOptimalTakeProfit(coinData[newAlert.coinId].prediction.current_price, coinData[newAlert.coinId].prediction.indicators.volatility).toFixed(4)}
                    </button>
                  </div>
                </div>
              )}

              <div className="flex space-x-3">
                <button
                  onClick={() => setShowAddAlert(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={addAlert}
                  disabled={!newAlert.coinId || !newAlert.targetPrice}
                  className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add Alert
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Position Tracker */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Target className="w-5 h-5 text-green-500" />
            <h3 className="text-lg font-semibold text-gray-900">Position Tracker</h3>
          </div>
        </div>

        {positions.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">No positions tracked yet</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {selectedCoins.map(coinId => {
                const coin = coinData[coinId]
                return coin ? (
                  <button
                    key={coinId}
                    onClick={() => addPosition(coinId)}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 text-sm"
                  >
                    Track {coin.coin.symbol}
                  </button>
                ) : null
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {positions.map(position => {
              const coin = coinData[position.coinId]
              if (!coin) return null

              return (
                <div key={position.coinId} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <span className="font-medium">{coin.coin.name}</span>
                      <span className="text-sm text-gray-500">
                        {position.quantity.toLocaleString()} {coin.coin.symbol}
                      </span>
                    </div>
                    <button
                      onClick={() => removePosition(position.coinId)}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <div className="text-gray-500">Entry Price</div>
                      <div className="font-medium">${position.entryPrice.toFixed(4)}</div>
                    </div>
                    <div>
                      <div className="text-gray-500">Current Price</div>
                      <div className="font-medium">${coin.prediction.current_price.toFixed(4)}</div>
                    </div>
                    <div>
                      <div className="text-gray-500">P&L</div>
                      <div className={`font-medium ${getPnLColor(position.pnl)}`}>
                        ${position.pnl.toFixed(2)} ({position.pnlPercentage.toFixed(2)}%)
                      </div>
                    </div>
                    <div>
                      <div className="text-gray-500">Current Value</div>
                      <div className="font-medium">${position.currentValue.toFixed(2)}</div>
                    </div>
                  </div>

                  <div className="mt-3 flex space-x-2">
                    <input
                      type="number"
                      step="0.0001"
                      placeholder="Stop Loss"
                      value={position.stopLoss || ''}
                      onChange={(e) => updatePosition(position.coinId, { stopLoss: parseFloat(e.target.value) || undefined })}
                      className="flex-1 text-sm border border-gray-300 rounded px-2 py-1"
                    />
                    <input
                      type="number"
                      step="0.0001"
                      placeholder="Take Profit"
                      value={position.takeProfit || ''}
                      onChange={(e) => updatePosition(position.coinId, { takeProfit: parseFloat(e.target.value) || undefined })}
                      className="flex-1 text-sm border border-gray-300 rounded px-2 py-1"
                    />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Risk Summary */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center space-x-2 mb-4">
          <AlertTriangle className="w-5 h-5 text-orange-500" />
          <h3 className="text-lg font-semibold text-gray-900">Risk Summary</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {alerts.filter(a => a.isActive).length}
            </div>
            <div className="text-sm text-gray-500">Active Alerts</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {positions.length}
            </div>
            <div className="text-sm text-gray-500">Tracked Positions</div>
          </div>
          <div className="text-center">
            <div className={`text-2xl font-bold ${getPnLColor(positions.reduce((sum, pos) => sum + pos.pnl, 0))}`}>
              ${positions.reduce((sum, pos) => sum + pos.pnl, 0).toFixed(2)}
            </div>
            <div className="text-sm text-gray-500">Total P&L</div>
          </div>
        </div>
      </div>
    </div>
  )
}