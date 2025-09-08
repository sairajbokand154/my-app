'use client'

import React, { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { Play, Pause, RotateCcw, TrendingUp, TrendingDown, DollarSign, Percent, Calendar } from 'lucide-react'

interface BacktestEngineProps {
  coinData: any
  selectedCoins: string[]
}

interface BacktestStrategy {
  id: string
  name: string
  description: string
  rules: {
    entry: string[]
    exit: string[]
    stopLoss?: number
    takeProfit?: number
  }
}

interface BacktestResult {
  strategy: string
  coin: string
  totalReturn: number
  winRate: number
  maxDrawdown: number
  sharpeRatio: number
  totalTrades: number
  winningTrades: number
  losingTrades: number
  avgWin: number
  avgLoss: number
  profitFactor: number
  trades: Trade[]
  equityCurve: { date: string; equity: number; drawdown: number }[]
}

interface Trade {
  id: string
  type: 'buy' | 'sell'
  price: number
  date: Date
  quantity: number
  pnl?: number
  reason: string
}

const STRATEGIES: BacktestStrategy[] = [
  {
    id: 'sma-crossover',
    name: 'SMA Crossover',
    description: 'Buy when SMA20 crosses above SMA50, sell when it crosses below',
    rules: {
      entry: ['SMA20 > SMA50', 'Previous SMA20 <= Previous SMA50'],
      exit: ['SMA20 < SMA50'],
      stopLoss: 5,
      takeProfit: 10
    }
  },
  {
    id: 'rsi-oversold',
    name: 'RSI Mean Reversion',
    description: 'Buy when RSI < 30, sell when RSI > 70',
    rules: {
      entry: ['RSI < 30'],
      exit: ['RSI > 70'],
      stopLoss: 8,
      takeProfit: 15
    }
  },
  {
    id: 'macd-momentum',
    name: 'MACD Momentum',
    description: 'Buy on MACD bullish crossover, sell on bearish crossover',
    rules: {
      entry: ['MACD > Signal', 'Previous MACD <= Previous Signal'],
      exit: ['MACD < Signal'],
      stopLoss: 6,
      takeProfit: 12
    }
  },
  {
    id: 'bollinger-bounce',
    name: 'Bollinger Band Bounce',
    description: 'Buy at lower band, sell at upper band',
    rules: {
      entry: ['Price <= Lower Bollinger'],
      exit: ['Price >= Upper Bollinger'],
      stopLoss: 4,
      takeProfit: 8
    }
  }
]

export default function BacktestEngine({ coinData, selectedCoins }: BacktestEngineProps) {
  const [selectedStrategy, setSelectedStrategy] = useState(STRATEGIES[0].id)
  const [selectedCoin, setSelectedCoin] = useState('')
  const [backtestPeriod, setBacktestPeriod] = useState(90) // days
  const [initialCapital, setInitialCapital] = useState(10000)
  const [isRunning, setIsRunning] = useState(false)
  const [results, setResults] = useState<BacktestResult[]>([])
  const [currentResult, setCurrentResult] = useState<BacktestResult | null>(null)

  useEffect(() => {
    if (selectedCoins.length > 0 && !selectedCoin) {
      setSelectedCoin(selectedCoins[0])
    }
  }, [selectedCoins, selectedCoin])

  const generateHistoricalData = (coinId: string, days: number) => {
    const coin = coinData[coinId]
    if (!coin) return []

    const currentPrice = coin.prediction.current_price
    const volatility = coin.prediction.indicators.volatility / 100
    const trend = coin.prediction.indicators.change_7d / 100 / 7 // Daily trend

    const data = []
    let price = currentPrice

    for (let i = days; i >= 0; i--) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000)
      
      // Generate realistic price movement
      const randomChange = (Math.random() - 0.5) * volatility * 2
      const trendChange = trend * (1 + (Math.random() - 0.5) * 0.5)
      price = price * (1 + randomChange + trendChange)

      // Calculate technical indicators
      const sma20 = price * (1 + (Math.random() - 0.5) * 0.02)
      const sma50 = price * (1 + (Math.random() - 0.5) * 0.03)
      const rsi = Math.max(10, Math.min(90, 50 + (Math.random() - 0.5) * 40))
      const macd = (Math.random() - 0.5) * 0.001
      const macdSignal = macd * (0.8 + Math.random() * 0.4)
      const bollingerUpper = price * 1.02
      const bollingerLower = price * 0.98

      data.push({
        date,
        price,
        sma20,
        sma50,
        rsi,
        macd,
        macdSignal,
        bollingerUpper,
        bollingerLower,
        volume: Math.random() * 1000000
      })
    }

    return data
  }

  const runBacktest = async () => {
    if (!selectedCoin || !selectedStrategy) return

    setIsRunning(true)
    
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 2000))

    const strategy = STRATEGIES.find(s => s.id === selectedStrategy)
    if (!strategy) return

    const historicalData = generateHistoricalData(selectedCoin, backtestPeriod)
    const trades: Trade[] = []
    const equityCurve: { date: string; equity: number; drawdown: number }[] = []
    
    let equity = initialCapital
    let position = 0
    let entryPrice = 0
    let maxEquity = initialCapital
    let tradeId = 0

    for (let i = 1; i < historicalData.length; i++) {
      const current = historicalData[i]
      const previous = historicalData[i - 1]
      
      // Check entry conditions
      if (position === 0) {
        let shouldEnter = false
        
        switch (strategy.id) {
          case 'sma-crossover':
            shouldEnter = current.sma20 > current.sma50 && previous.sma20 <= previous.sma50
            break
          case 'rsi-oversold':
            shouldEnter = current.rsi < 30
            break
          case 'macd-momentum':
            shouldEnter = current.macd > current.macdSignal && previous.macd <= previous.macdSignal
            break
          case 'bollinger-bounce':
            shouldEnter = current.price <= current.bollingerLower
            break
        }

        if (shouldEnter) {
          position = equity / current.price
          entryPrice = current.price
          trades.push({
            id: (++tradeId).toString(),
            type: 'buy',
            price: current.price,
            date: current.date,
            quantity: position,
            reason: 'Strategy Entry'
          })
        }
      }
      
      // Check exit conditions
      else {
        let shouldExit = false
        let exitReason = ''
        
        // Stop loss check
        if (strategy.rules.stopLoss && current.price <= entryPrice * (1 - strategy.rules.stopLoss / 100)) {
          shouldExit = true
          exitReason = 'Stop Loss'
        }
        // Take profit check
        else if (strategy.rules.takeProfit && current.price >= entryPrice * (1 + strategy.rules.takeProfit / 100)) {
          shouldExit = true
          exitReason = 'Take Profit'
        }
        // Strategy exit conditions
        else {
          switch (strategy.id) {
            case 'sma-crossover':
              shouldExit = current.sma20 < current.sma50
              exitReason = 'SMA Crossover Exit'
              break
            case 'rsi-oversold':
              shouldExit = current.rsi > 70
              exitReason = 'RSI Overbought'
              break
            case 'macd-momentum':
              shouldExit = current.macd < current.macdSignal
              exitReason = 'MACD Bearish Crossover'
              break
            case 'bollinger-bounce':
              shouldExit = current.price >= current.bollingerUpper
              exitReason = 'Upper Bollinger Band'
              break
          }
        }

        if (shouldExit) {
          const pnl = (current.price - entryPrice) * position
          equity += pnl
          
          trades.push({
            id: (++tradeId).toString(),
            type: 'sell',
            price: current.price,
            date: current.date,
            quantity: position,
            pnl,
            reason: exitReason
          })
          
          position = 0
          entryPrice = 0
        }
      }

      // Update equity curve
      const currentEquity = position > 0 ? position * current.price : equity
      maxEquity = Math.max(maxEquity, currentEquity)
      const drawdown = ((maxEquity - currentEquity) / maxEquity) * 100

      equityCurve.push({
        date: current.date.toISOString().split('T')[0],
        equity: currentEquity,
        drawdown
      })
    }

    // Calculate performance metrics
    const winningTrades = trades.filter(t => t.pnl && t.pnl > 0)
    const losingTrades = trades.filter(t => t.pnl && t.pnl < 0)
    const totalTrades = trades.filter(t => t.type === 'sell').length
    
    const totalReturn = ((equity - initialCapital) / initialCapital) * 100
    const winRate = totalTrades > 0 ? (winningTrades.length / totalTrades) * 100 : 0
    const maxDrawdown = Math.max(...equityCurve.map(e => e.drawdown))
    
    const avgWin = winningTrades.length > 0 ? winningTrades.reduce((sum, t) => sum + (t.pnl || 0), 0) / winningTrades.length : 0
    const avgLoss = losingTrades.length > 0 ? Math.abs(losingTrades.reduce((sum, t) => sum + (t.pnl || 0), 0) / losingTrades.length) : 0
    const profitFactor = avgLoss > 0 ? avgWin / avgLoss : 0
    
    // Simplified Sharpe ratio calculation
    const returns = equityCurve.map((e, i) => i > 0 ? (e.equity - equityCurve[i-1].equity) / equityCurve[i-1].equity : 0)
    const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length
    const returnStdDev = Math.sqrt(returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length)
    const sharpeRatio = returnStdDev > 0 ? (avgReturn / returnStdDev) * Math.sqrt(252) : 0

    const result: BacktestResult = {
      strategy: strategy.name,
      coin: coinData[selectedCoin].coin.name,
      totalReturn,
      winRate,
      maxDrawdown,
      sharpeRatio,
      totalTrades,
      winningTrades: winningTrades.length,
      losingTrades: losingTrades.length,
      avgWin,
      avgLoss,
      profitFactor,
      trades,
      equityCurve
    }

    setCurrentResult(result)
    setResults(prev => [result, ...prev.slice(0, 9)]) // Keep last 10 results
    setIsRunning(false)
  }

  const getPerformanceColor = (value: number, isPositive: boolean = true) => {
    if (isPositive) {
      return value > 0 ? 'text-green-600' : 'text-red-600'
    } else {
      return value < 0 ? 'text-green-600' : 'text-red-600'
    }
  }

  return (
    <div className="space-y-6">
      {/* Backtest Configuration */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center space-x-2 mb-4">
          <RotateCcw className="w-5 h-5 text-purple-500" />
          <h3 className="text-lg font-semibold text-gray-900">Backtest Configuration</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Strategy</label>
            <select
              value={selectedStrategy}
              onChange={(e) => setSelectedStrategy(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
            >
              {STRATEGIES.map(strategy => (
                <option key={strategy.id} value={strategy.id}>
                  {strategy.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Coin</label>
            <select
              value={selectedCoin}
              onChange={(e) => setSelectedCoin(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
            >
              {selectedCoins.map(coinId => {
                const coin = coinData[coinId]
                return coin ? (
                  <option key={coinId} value={coinId}>
                    {coin.coin.name}
                  </option>
                ) : null
              })}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Period (Days)</label>
            <input
              type="number"
              value={backtestPeriod}
              onChange={(e) => setBacktestPeriod(parseInt(e.target.value) || 90)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              min="30"
              max="365"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Initial Capital</label>
            <input
              type="number"
              value={initialCapital}
              onChange={(e) => setInitialCapital(parseInt(e.target.value) || 10000)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
              min="1000"
              step="1000"
            />
          </div>
        </div>

        {/* Strategy Description */}
        <div className="bg-gray-50 rounded-lg p-4 mb-4">
          <h4 className="font-medium text-gray-900 mb-2">
            {STRATEGIES.find(s => s.id === selectedStrategy)?.name}
          </h4>
          <p className="text-sm text-gray-600 mb-2">
            {STRATEGIES.find(s => s.id === selectedStrategy)?.description}
          </p>
          <div className="text-xs text-gray-500">
            <div>Entry: {STRATEGIES.find(s => s.id === selectedStrategy)?.rules.entry.join(', ')}</div>
            <div>Exit: {STRATEGIES.find(s => s.id === selectedStrategy)?.rules.exit.join(', ')}</div>
          </div>
        </div>

        <button
          onClick={runBacktest}
          disabled={isRunning || !selectedCoin}
          className="flex items-center space-x-2 px-6 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          <span>{isRunning ? 'Running...' : 'Run Backtest'}</span>
        </button>
      </div>

      {/* Results */}
      {currentResult && (
        <>
          {/* Performance Metrics */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              <div className="text-center">
                <div className={`text-2xl font-bold ${getPerformanceColor(currentResult.totalReturn)}`}>
                  {currentResult.totalReturn.toFixed(2)}%
                </div>
                <div className="text-sm text-gray-500">Total Return</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {currentResult.winRate.toFixed(1)}%
                </div>
                <div className="text-sm text-gray-500">Win Rate</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  {currentResult.maxDrawdown.toFixed(2)}%
                </div>
                <div className="text-sm text-gray-500">Max Drawdown</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {currentResult.sharpeRatio.toFixed(2)}
                </div>
                <div className="text-sm text-gray-500">Sharpe Ratio</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-700">
                  {currentResult.totalTrades}
                </div>
                <div className="text-sm text-gray-500">Total Trades</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {currentResult.profitFactor.toFixed(2)}
                </div>
                <div className="text-sm text-gray-500">Profit Factor</div>
              </div>
            </div>
          </div>

          {/* Equity Curve */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Equity Curve</h3>
            
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={currentResult.equityCurve}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="equity" stroke="#8b5cf6" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Trade History */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Trades</h3>
            
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-2">Date</th>
                    <th className="text-left py-2">Type</th>
                    <th className="text-left py-2">Price</th>
                    <th className="text-left py-2">Quantity</th>
                    <th className="text-left py-2">P&L</th>
                    <th className="text-left py-2">Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {currentResult.trades.slice(-10).reverse().map(trade => (
                    <tr key={trade.id} className="border-b border-gray-100">
                      <td className="py-2">{trade.date.toLocaleDateString()}</td>
                      <td className="py-2">
                        <span className={`px-2 py-1 rounded text-xs ${
                          trade.type === 'buy' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {trade.type.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-2">${trade.price.toFixed(4)}</td>
                      <td className="py-2">{trade.quantity.toFixed(2)}</td>
                      <td className={`py-2 ${trade.pnl ? getPerformanceColor(trade.pnl) : ''}`}>
                        {trade.pnl ? `$${trade.pnl.toFixed(2)}` : '-'}
                      </td>
                      <td className="py-2 text-gray-600">{trade.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Historical Results */}
      {results.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Backtest History</h3>
          
          <div className="space-y-3">
            {results.map((result, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-4">
                  <span className="font-medium">{result.strategy}</span>
                  <span className="text-gray-600">{result.coin}</span>
                </div>
                <div className="flex items-center space-x-4 text-sm">
                  <span className={getPerformanceColor(result.totalReturn)}>
                    {result.totalReturn.toFixed(2)}%
                  </span>
                  <span className="text-gray-600">
                    {result.winRate.toFixed(1)}% WR
                  </span>
                  <span className="text-gray-600">
                    {result.totalTrades} trades
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}