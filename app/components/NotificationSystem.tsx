'use client'

import React, { useState, useEffect } from 'react'
import { Bell, X, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react'

interface Notification {
  id: string
  type: 'price_alert' | 'prediction_hit' | 'volatility_warning'
  title: string
  message: string
  coin?: string
  timestamp: Date
  read: boolean
}

interface NotificationSystemProps {
  coinData: any
}

export default function NotificationSystem({ coinData }: NotificationSystemProps) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [showPanel, setShowPanel] = useState(false)
  const [priceAlerts, setPriceAlerts] = useState<{ [key: string]: { above?: number, below?: number } }>({})

  useEffect(() => {
    checkForAlerts()
  }, [coinData, priceAlerts])

  const checkForAlerts = () => {
    if (!coinData) return

    Object.keys(coinData).forEach(coinId => {
      const coin = coinData[coinId]
      const alerts = priceAlerts[coinId]
      
      if (!coin || !alerts) return

      const currentPrice = coin.prediction.current_price
      const change24h = coin.prediction.indicators.change_24h

      // Price alerts
      if (alerts.above && currentPrice >= alerts.above) {
        addNotification({
          type: 'price_alert',
          title: `${coin.coin.name} Price Alert`,
          message: `${coin.coin.symbol} has reached $${currentPrice.toFixed(6)} (above your alert of $${alerts.above})`,
          coin: coinId
        })
        // Remove the alert to prevent spam
        setPriceAlerts(prev => ({
          ...prev,
          [coinId]: { ...prev[coinId], above: undefined }
        }))
      }

      if (alerts.below && currentPrice <= alerts.below) {
        addNotification({
          type: 'price_alert',
          title: `${coin.coin.name} Price Alert`,
          message: `${coin.coin.symbol} has dropped to $${currentPrice.toFixed(6)} (below your alert of $${alerts.below})`,
          coin: coinId
        })
        // Remove the alert to prevent spam
        setPriceAlerts(prev => ({
          ...prev,
          [coinId]: { ...prev[coinId], below: undefined }
        }))
      }

      // Volatility warnings
      if (Math.abs(change24h) > 15) {
        addNotification({
          type: 'volatility_warning',
          title: `High Volatility Warning`,
          message: `${coin.coin.symbol} has moved ${change24h.toFixed(2)}% in the last 24 hours`,
          coin: coinId
        })
      }

      // Prediction hits (simulated)
      const predictionChange = ((coin.prediction.predicted_price - coin.prediction.current_price) / coin.prediction.current_price) * 100
      if (Math.abs(predictionChange) > 10) {
        addNotification({
          type: 'prediction_hit',
          title: `Significant Prediction`,
          message: `Our model predicts ${coin.coin.symbol} could ${predictionChange > 0 ? 'gain' : 'lose'} ${Math.abs(predictionChange).toFixed(1)}%`,
          coin: coinId
        })
      }
    })
  }

  const addNotification = (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: Notification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: new Date(),
      read: false
    }

    setNotifications(prev => {
      // Check if similar notification already exists (prevent spam)
      const exists = prev.some(n => 
        n.type === notification.type && 
        n.coin === notification.coin && 
        Date.now() - n.timestamp.getTime() < 300000 // 5 minutes
      )
      
      if (exists) return prev
      
      return [newNotification, ...prev.slice(0, 9)] // Keep only 10 notifications
    })

    // Show browser notification if permission granted
    if (Notification.permission === 'granted') {
      new Notification(notification.title, {
        body: notification.message,
        icon: '/favicon.ico'
      })
    }
  }

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    )
  }

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  const requestNotificationPermission = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission()
    }
  }

  const unreadCount = notifications.filter(n => !n.read).length

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'price_alert':
        return <Bell className="w-4 h-4 text-blue-500" />
      case 'prediction_hit':
        return <TrendingUp className="w-4 h-4 text-green-500" />
      case 'volatility_warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />
      default:
        return <Bell className="w-4 h-4 text-gray-500" />
    }
  }

  return (
    <div className="relative">
      {/* Notification Bell */}
      <button
        onClick={() => {
          setShowPanel(!showPanel)
          requestNotificationPermission()
        }}
        className="relative p-2 text-gray-600 hover:text-gray-900 transition-colors"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Panel */}
      {showPanel && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-lg shadow-lg border z-50">
          <div className="p-4 border-b">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Notifications</h3>
              <button
                onClick={() => setShowPanel(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                No notifications yet
              </div>
            ) : (
              notifications.map(notification => (
                <div
                  key={notification.id}
                  className={`p-4 border-b hover:bg-gray-50 ${
                    !notification.read ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => markAsRead(notification.id)}
                >
                  <div className="flex items-start space-x-3">
                    {getNotificationIcon(notification.type)}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">
                        {notification.title}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        {notification.message}
                      </p>
                      <p className="text-xs text-gray-400 mt-2">
                        {notification.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        removeNotification(notification.id)
                      }}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Price Alert Setup */}
          <div className="p-4 border-t bg-gray-50">
            <p className="text-xs text-gray-600 mb-2">Set price alerts for your coins</p>
            <div className="space-y-2">
              {Object.keys(coinData || {}).slice(0, 2).map(coinId => {
                const coin = coinData[coinId]
                if (!coin) return null

                return (
                  <div key={coinId} className="flex items-center space-x-2">
                    <span className="text-xs font-medium w-12">{coin.coin.symbol}</span>
                    <input
                      type="number"
                      placeholder="Above"
                      step="0.000001"
                      className="flex-1 px-2 py-1 text-xs border rounded"
                      onChange={(e) => {
                        const value = parseFloat(e.target.value)
                        if (!isNaN(value)) {
                          setPriceAlerts(prev => ({
                            ...prev,
                            [coinId]: { ...prev[coinId], above: value }
                          }))
                        }
                      }}
                    />
                    <input
                      type="number"
                      placeholder="Below"
                      step="0.000001"
                      className="flex-1 px-2 py-1 text-xs border rounded"
                      onChange={(e) => {
                        const value = parseFloat(e.target.value)
                        if (!isNaN(value)) {
                          setPriceAlerts(prev => ({
                            ...prev,
                            [coinId]: { ...prev[coinId], below: value }
                          }))
                        }
                      }}
                    />
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}