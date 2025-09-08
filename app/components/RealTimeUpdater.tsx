'use client'

import React, { useEffect, useState } from 'react'
import { Activity, Wifi, WifiOff } from 'lucide-react'

interface RealTimeUpdaterProps {
  onUpdate: () => void
  interval?: number
}

export default function RealTimeUpdater({ onUpdate, interval = 30000 }: RealTimeUpdaterProps) {
  const [isConnected, setIsConnected] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const [countdown, setCountdown] = useState(interval / 1000)

  useEffect(() => {
    const updateInterval = setInterval(async () => {
      try {
        await onUpdate()
        setLastUpdate(new Date())
        setIsConnected(true)
      } catch (error) {
        console.log('Update failed, will retry next cycle')
        setIsConnected(false)
      }
      setCountdown(interval / 1000)
    }, interval)

    const countdownInterval = setInterval(() => {
      setCountdown(prev => prev > 0 ? prev - 1 : interval / 1000)
    }, 1000)

    // Check connection status
    const handleOnline = () => setIsConnected(true)
    const handleOffline = () => setIsConnected(false)
    
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      clearInterval(updateInterval)
      clearInterval(countdownInterval)
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [onUpdate, interval])

  return (
    <div className="flex items-center space-x-2 text-sm text-gray-500">
      {isConnected ? (
        <Wifi className="w-4 h-4 text-green-500" />
      ) : (
        <WifiOff className="w-4 h-4 text-red-500" />
      )}
      <span>
        {isConnected ? (
          <>
            Last update: {lastUpdate.toLocaleTimeString()} • Next in {countdown}s
          </>
        ) : (
          'Offline - Updates paused'
        )}
      </span>
      <Activity className="w-4 h-4 animate-pulse text-blue-500" />
    </div>
  )
}