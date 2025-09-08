'use client'

import React, { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Area, AreaChart } from 'recharts'
import { TrendingUp, TrendingDown, Activity, Target } from 'lucide-react'

interface PriceChartProps {
  coin: {
    id: string
    name: string
    symbol: string
    color: string
  }
  prediction: {
    current_price: number
    predicted_price: number
    trend: string
    confidence: number
  }
}

export default function PriceChart({ coin, prediction }: PriceChartProps) {
  const [chartData, setChartData] = useState<any[]>([])
  const [timeframe, setTimeframe] = useState('7d')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchChartData()
  }, [coin.id, timeframe])

  const fetchChartData = async () => {
    setLoading(true)
    try {
      const days = timeframe === '1d' ? 1 : timeframe === '7d' ? 7 : 30
      const response = await fetch(
        `https://api.coingecko.com/api/v3/coins/${coin.id}/market_chart?vs_currency=usd&days=${days}&interval=${days === 1 ? 'hourly' : 'daily'}`
      )
      
      if (response.ok) {
        const data = await response.json()
        const prices = data.prices.map((price: [number, number], index: number) => ({
          timestamp: price[0],
          date: new Date(price[0]).toLocaleDateString(),
          time: new Date(price[0]).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          price: price[1],
          volume: data.total_volumes[index] ? data.total_volumes[index][1] : 0
        }))
        
        // Add prediction point
        const lastPrice = prices[prices.length - 1]
        const predictionPoint = {
          timestamp: lastPrice.timestamp + (24 * 60 * 60 * 1000), // +1 day
          date: new Date(lastPrice.timestamp + (24 * 60 * 60 * 1000)).toLocaleDateString(),
          time: new Date(lastPrice.timestamp + (24 * 60 * 60 * 1000)).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          price: prediction.predicted_price,
          volume: 0,
          isPrediction: true
        }
        
        setChartData([...prices, predictionPoint])
      }
    } catch (error) {
      console.error('Error fetching chart data:', error)
    } finally {
      setLoading(false)
    }
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-3 border rounded-lg shadow-lg">
          <p className="text-sm font-medium">{data.isPrediction ? 'Prediction' : data.date}</p>
          <p className="text-sm text-gray-600">{data.time}</p>
          <p className="text-lg font-bold" style={{ color: coin.color }}>
            ${data.price.toFixed(6)}
          </p>
          {data.isPrediction && (
            <p className="text-xs text-blue-600">Confidence: {prediction.confidence}%</p>
          )}
        </div>
      )
    }
    return null
  }

  const priceChange = ((prediction.predicted_price - prediction.current_price) / prediction.current_price) * 100

  if (loading) {
    return (
      <div className="w-full h-80 bg-gray-50 rounded-lg flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Activity className="w-5 h-5 animate-spin text-blue-500" />
          <span className="text-gray-600">Loading chart data...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full">
      {/* Chart Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: coin.color + '20' }}>
            <span className="text-sm font-bold" style={{ color: coin.color }}>{coin.symbol[0]}</span>
          </div>
          <div>
            <h4 className="font-semibold text-gray-900">{coin.name} Price Chart</h4>
            <p className="text-sm text-gray-500">Current: ${prediction.current_price.toFixed(6)}</p>
          </div>
        </div>
        
        {/* Timeframe Selector */}
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          {['1d', '7d', '30d'].map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-3 py-1 text-sm rounded-md transition-colors ${
                timeframe === tf
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* Prediction Summary */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="flex items-center space-x-2">
            <Target className="w-4 h-4 text-blue-500" />
            <span className="text-sm text-gray-600">Prediction</span>
          </div>
          <p className="text-lg font-bold text-gray-900">${prediction.predicted_price.toFixed(6)}</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="flex items-center space-x-2">
            {priceChange >= 0 ? (
              <TrendingUp className="w-4 h-4 text-green-500" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-500" />
            )}
            <span className="text-sm text-gray-600">Change</span>
          </div>
          <p className={`text-lg font-bold ${priceChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}%
          </p>
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="flex items-center space-x-2">
            <Activity className="w-4 h-4 text-purple-500" />
            <span className="text-sm text-gray-600">Confidence</span>
          </div>
          <p className="text-lg font-bold text-gray-900">{prediction.confidence}%</p>
        </div>
      </div>

      {/* Interactive Chart */}
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id={`gradient-${coin.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={coin.color} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={coin.color} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="time"
              tick={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              domain={['dataMin * 0.95', 'dataMax * 1.05']}
              tick={{ fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `$${value.toFixed(6)}`}
            />
            <Tooltip content={<CustomTooltip />} />
            
            {/* Historical prices */}
            <Area
              type="monotone"
              dataKey="price"
              stroke={coin.color}
              strokeWidth={2}
              fill={`url(#gradient-${coin.id})`}
              connectNulls={false}
              dot={(props) => {
                if (props.payload?.isPrediction) {
                  return (
                    <circle
                      cx={props.cx}
                      cy={props.cy}
                      r={6}
                      fill="#3B82F6"
                      stroke="#1E40AF"
                      strokeWidth={2}
                    />
                  )
                }
                return null
              }}
            />
            
            {/* Current price line */}
            <ReferenceLine 
              y={prediction.current_price} 
              stroke="#6B7280" 
              strokeDasharray="5 5"
              label={{ value: "Current", position: "topRight" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}