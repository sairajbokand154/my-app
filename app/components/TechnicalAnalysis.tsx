'use client'

import React, { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { TrendingUp, TrendingDown, Activity, Target, AlertTriangle, Zap } from 'lucide-react'

interface TechnicalAnalysisProps {
  coinData: any
  selectedCoins: string[]
}

interface TechnicalIndicators {
  sma20: number
  sma50: number
  ema12: number
  ema26: number
  macd: number
  macdSignal: number
  rsi: number
  bollingerUpper: number
  bollingerLower: number
  bollingerMiddle: number
  support: number
  resistance: number
  pattern: string
  strength: number
}

export default function TechnicalAnalysis({ coinData, selectedCoins }: TechnicalAnalysisProps) {
  const [timeframe, setTimeframe] = useState('1d')
  const [selectedCoin, setSelectedCoin] = useState('')
  const [technicalData, setTechnicalData] = useState<{ [key: string]: TechnicalIndicators }>({})
  const [chartData, setChartData] = useState<any[]>([])
  const [patterns, setPatterns] = useState<any[]>([])

  useEffect(() => {
    if (selectedCoins.length > 0 && !selectedCoin) {
      setSelectedCoin(selectedCoins[0])
    }
  }, [selectedCoins, selectedCoin])

  useEffect(() => {
    if (coinData && selectedCoin) {
      calculateTechnicalIndicators()
      generateChartData()
      detectPatterns()
    }
  }, [coinData, selectedCoin, timeframe])

  const calculateTechnicalIndicators = () => {
    const coin = coinData[selectedCoin]
    if (!coin) return

    const currentPrice = coin.prediction.current_price
    const change24h = coin.prediction.indicators.change_24h
    const volatility = coin.prediction.indicators.volatility

    // Simulate historical prices for calculations
    const prices = generateHistoricalPrices(currentPrice, change24h, volatility, 50)
    
    // Calculate Moving Averages
    const sma20 = calculateSMA(prices, 20)
    const sma50 = calculateSMA(prices, 50)
    const ema12 = calculateEMA(prices, 12)
    const ema26 = calculateEMA(prices, 26)
    
    // Calculate MACD
    const macd = ema12 - ema26
    const macdSignal = calculateEMA([macd], 9)
    
    // Calculate RSI
    const rsi = calculateRSI(prices, 14)
    
    // Calculate Bollinger Bands
    const bollingerMiddle = sma20
    const stdDev = calculateStandardDeviation(prices.slice(-20))
    const bollingerUpper = bollingerMiddle + (stdDev * 2)
    const bollingerLower = bollingerMiddle - (stdDev * 2)
    
    // Calculate Support/Resistance
    const support = Math.min(...prices.slice(-20)) * 0.98
    const resistance = Math.max(...prices.slice(-20)) * 1.02
    
    // Pattern Recognition
    const pattern = detectChartPattern(prices)
    const strength = calculatePatternStrength(prices, pattern)

    setTechnicalData({
      ...technicalData,
      [selectedCoin]: {
        sma20,
        sma50,
        ema12,
        ema26,
        macd,
        macdSignal,
        rsi,
        bollingerUpper,
        bollingerLower,
        bollingerMiddle,
        support,
        resistance,
        pattern,
        strength
      }
    })
  }

  const generateHistoricalPrices = (currentPrice: number, change24h: number, volatility: number, periods: number) => {
    const prices = []
    let price = currentPrice
    
    for (let i = periods; i >= 0; i--) {
      const randomChange = (Math.random() - 0.5) * volatility * 0.1
      const trendChange = (change24h / 100) * (1 / periods)
      price = price * (1 + trendChange + randomChange)
      prices.unshift(price)
    }
    
    return prices
  }

  const calculateSMA = (prices: number[], period: number) => {
    const slice = prices.slice(-period)
    return slice.reduce((sum, price) => sum + price, 0) / slice.length
  }

  const calculateEMA = (prices: number[], period: number) => {
    const multiplier = 2 / (period + 1)
    let ema = prices[0]
    
    for (let i = 1; i < prices.length; i++) {
      ema = (prices[i] * multiplier) + (ema * (1 - multiplier))
    }
    
    return ema
  }

  const calculateRSI = (prices: number[], period: number) => {
    const changes = []
    for (let i = 1; i < prices.length; i++) {
      changes.push(prices[i] - prices[i - 1])
    }
    
    const gains = changes.map(change => change > 0 ? change : 0)
    const losses = changes.map(change => change < 0 ? Math.abs(change) : 0)
    
    const avgGain = gains.slice(-period).reduce((sum, gain) => sum + gain, 0) / period
    const avgLoss = losses.slice(-period).reduce((sum, loss) => sum + loss, 0) / period
    
    const rs = avgGain / avgLoss
    return 100 - (100 / (1 + rs))
  }

  const calculateStandardDeviation = (prices: number[]) => {
    const mean = prices.reduce((sum, price) => sum + price, 0) / prices.length
    const squaredDiffs = prices.map(price => Math.pow(price - mean, 2))
    const avgSquaredDiff = squaredDiffs.reduce((sum, diff) => sum + diff, 0) / squaredDiffs.length
    return Math.sqrt(avgSquaredDiff)
  }

  const detectChartPattern = (prices: number[]) => {
    const recent = prices.slice(-10)
    const trend = recent[recent.length - 1] - recent[0]
    const volatility = calculateStandardDeviation(recent)
    
    if (volatility < recent[0] * 0.02) return 'Consolidation'
    if (trend > recent[0] * 0.05) return 'Ascending Triangle'
    if (trend < -recent[0] * 0.05) return 'Descending Triangle'
    if (Math.abs(trend) < recent[0] * 0.02) return 'Sideways Channel'
    
    // More complex patterns
    const highs = []
    const lows = []
    for (let i = 1; i < recent.length - 1; i++) {
      if (recent[i] > recent[i-1] && recent[i] > recent[i+1]) highs.push(recent[i])
      if (recent[i] < recent[i-1] && recent[i] < recent[i+1]) lows.push(recent[i])
    }
    
    if (highs.length >= 2 && lows.length >= 2) {
      if (highs[highs.length-1] > highs[0] && lows[lows.length-1] > lows[0]) return 'Rising Wedge'
      if (highs[highs.length-1] < highs[0] && lows[lows.length-1] < lows[0]) return 'Falling Wedge'
    }
    
    return 'No Clear Pattern'
  }

  const calculatePatternStrength = (prices: number[], pattern: string) => {
    const volatility = calculateStandardDeviation(prices.slice(-10))
    const avgPrice = prices.slice(-10).reduce((sum, p) => sum + p, 0) / 10
    const relativeVolatility = volatility / avgPrice
    
    const strengthMap: { [key: string]: number } = {
      'Ascending Triangle': 85,
      'Descending Triangle': 80,
      'Rising Wedge': 75,
      'Falling Wedge': 75,
      'Consolidation': 60,
      'Sideways Channel': 50,
      'No Clear Pattern': 30
    }
    
    const baseStrength = strengthMap[pattern] || 30
    return Math.max(20, Math.min(95, baseStrength - (relativeVolatility * 1000)))
  }

  const generateChartData = () => {
    const coin = coinData[selectedCoin]
    if (!coin) return

    const currentPrice = coin.prediction.current_price
    const indicators = technicalData[selectedCoin]
    if (!indicators) return

    const data = []
    const periods = timeframe === '1h' ? 24 : timeframe === '4h' ? 24 : timeframe === '1d' ? 30 : 30
    
    for (let i = periods; i >= 0; i--) {
      const basePrice = currentPrice * (1 + (Math.random() - 0.5) * 0.1)
      data.push({
        time: new Date(Date.now() - i * getTimeframeMs()).toLocaleDateString(),
        price: basePrice,
        sma20: indicators.sma20 * (1 + (Math.random() - 0.5) * 0.05),
        sma50: indicators.sma50 * (1 + (Math.random() - 0.5) * 0.05),
        bollingerUpper: indicators.bollingerUpper * (1 + (Math.random() - 0.5) * 0.03),
        bollingerLower: indicators.bollingerLower * (1 + (Math.random() - 0.5) * 0.03),
        support: indicators.support,
        resistance: indicators.resistance
      })
    }
    
    setChartData(data)
  }

  const getTimeframeMs = () => {
    switch (timeframe) {
      case '1h': return 60 * 60 * 1000
      case '4h': return 4 * 60 * 60 * 1000
      case '1d': return 24 * 60 * 60 * 1000
      case '1w': return 7 * 24 * 60 * 60 * 1000
      default: return 24 * 60 * 60 * 1000
    }
  }

  const detectPatterns = () => {
    const detectedPatterns = selectedCoins.map(coinId => {
      const coin = coinData[coinId]
      if (!coin) return null

      const indicators = technicalData[coinId]
      if (!indicators) return null

      return {
        coin: coin.coin.name,
        symbol: coin.coin.symbol,
        pattern: indicators.pattern,
        strength: indicators.strength,
        signal: indicators.rsi > 70 ? 'Overbought' : indicators.rsi < 30 ? 'Oversold' : 'Neutral',
        macdSignal: indicators.macd > indicators.macdSignal ? 'Bullish' : 'Bearish'
      }
    }).filter(Boolean)

    setPatterns(detectedPatterns)
  }

  const getRSIColor = (rsi: number) => {
    if (rsi > 70) return 'text-red-600'
    if (rsi < 30) return 'text-green-600'
    return 'text-gray-600'
  }

  const getPatternColor = (strength: number) => {
    if (strength > 80) return 'text-green-600'
    if (strength > 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const currentIndicators = technicalData[selectedCoin]

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Coin</label>
              <select
                value={selectedCoin}
                onChange={(e) => setSelectedCoin(e.target.value)}
                className="ml-2 border border-gray-300 rounded px-3 py-1 text-sm"
              >
                {selectedCoins.map(coinId => {
                  const coin = coinData[coinId]
                  return coin ? (
                    <option key={coinId} value={coinId}>
                      {coin.coin.symbol}
                    </option>
                  ) : null
                })}
              </select>
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-700">Timeframe</label>
              <div className="ml-2 flex space-x-1">
                {['1h', '4h', '1d', '1w'].map(tf => (
                  <button
                    key={tf}
                    onClick={() => setTimeframe(tf)}
                    className={`px-3 py-1 text-sm rounded ${
                      timeframe === tf
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Technical Indicators Dashboard */}
      {currentIndicators && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Activity className="w-4 h-4 text-blue-500" />
              <h3 className="text-sm font-semibold">RSI (14)</h3>
            </div>
            <div className={`text-2xl font-bold ${getRSIColor(currentIndicators.rsi)}`}>
              {currentIndicators.rsi.toFixed(1)}
            </div>
            <div className="text-xs text-gray-500">
              {currentIndicators.rsi > 70 ? 'Overbought' : currentIndicators.rsi < 30 ? 'Oversold' : 'Neutral'}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center space-x-2 mb-2">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <h3 className="text-sm font-semibold">MACD</h3>
            </div>
            <div className={`text-2xl font-bold ${currentIndicators.macd > currentIndicators.macdSignal ? 'text-green-600' : 'text-red-600'}`}>
              {currentIndicators.macd.toFixed(4)}
            </div>
            <div className="text-xs text-gray-500">
              {currentIndicators.macd > currentIndicators.macdSignal ? 'Bullish' : 'Bearish'}
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Target className="w-4 h-4 text-purple-500" />
              <h3 className="text-sm font-semibold">Support/Resistance</h3>
            </div>
            <div className="text-sm">
              <div className="text-green-600">S: ${currentIndicators.support.toFixed(4)}</div>
              <div className="text-red-600">R: ${currentIndicators.resistance.toFixed(4)}</div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Zap className="w-4 h-4 text-yellow-500" />
              <h3 className="text-sm font-semibold">Pattern</h3>
            </div>
            <div className={`text-sm font-medium ${getPatternColor(currentIndicators.strength)}`}>
              {currentIndicators.pattern}
            </div>
            <div className="text-xs text-gray-500">
              Strength: {currentIndicators.strength.toFixed(0)}%
            </div>
          </div>
        </div>
      )}

      {/* Price Chart with Technical Indicators */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Technical Analysis Chart - {coinData[selectedCoin]?.coin.name}
        </h3>
        
        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              
              {/* Price Line */}
              <Line type="monotone" dataKey="price" stroke="#2563eb" strokeWidth={2} dot={false} />
              
              {/* Moving Averages */}
              <Line type="monotone" dataKey="sma20" stroke="#10b981" strokeWidth={1} strokeDasharray="5 5" dot={false} />
              <Line type="monotone" dataKey="sma50" stroke="#f59e0b" strokeWidth={1} strokeDasharray="5 5" dot={false} />
              
              {/* Bollinger Bands */}
              <Line type="monotone" dataKey="bollingerUpper" stroke="#ef4444" strokeWidth={1} strokeDasharray="2 2" dot={false} />
              <Line type="monotone" dataKey="bollingerLower" stroke="#ef4444" strokeWidth={1} strokeDasharray="2 2" dot={false} />
              
              {/* Support/Resistance */}
              {currentIndicators && (
                <>
                  <ReferenceLine y={currentIndicators.support} stroke="#10b981" strokeDasharray="3 3" />
                  <ReferenceLine y={currentIndicators.resistance} stroke="#ef4444" strokeDasharray="3 3" />
                </>
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
        
        <div className="mt-4 flex flex-wrap gap-4 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-0.5 bg-blue-600"></div>
            <span>Price</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-0.5 bg-green-500" style={{ borderTop: '1px dashed' }}></div>
            <span>SMA 20</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-0.5 bg-yellow-500" style={{ borderTop: '1px dashed' }}></div>
            <span>SMA 50</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-0.5 bg-red-500" style={{ borderTop: '1px dotted' }}></div>
            <span>Bollinger Bands</span>
          </div>
        </div>
      </div>

      {/* Pattern Recognition */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center space-x-2 mb-4">
          <AlertTriangle className="w-5 h-5 text-orange-500" />
          <h3 className="text-lg font-semibold text-gray-900">Pattern Recognition</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {patterns.map((pattern, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">{pattern.symbol}</span>
                <span className={`text-sm ${getPatternColor(pattern.strength)}`}>
                  {pattern.strength.toFixed(0)}%
                </span>
              </div>
              <div className="text-sm text-gray-600 mb-1">{pattern.pattern}</div>
              <div className="flex justify-between text-xs">
                <span className={pattern.signal === 'Overbought' ? 'text-red-600' : pattern.signal === 'Oversold' ? 'text-green-600' : 'text-gray-600'}>
                  RSI: {pattern.signal}
                </span>
                <span className={pattern.macdSignal === 'Bullish' ? 'text-green-600' : 'text-red-600'}>
                  MACD: {pattern.macdSignal}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}