'use client'

import { useState, useEffect } from 'react'
import { TrendingUp, TrendingDown, DollarSign, Activity, AlertTriangle, Rocket } from 'lucide-react'
import PriceChart from './components/PriceChart'
import CoinCard from './components/CoinCard'
import PredictionCard from './components/PredictionCard'
import { generateMockData, addTechnicalIndicators, simplePredictionModel } from './utils/mockData'

const MEMECOINS = [
  { id: 'dogecoin', name: 'Dogecoin', symbol: 'DOGE', color: '#D4AF37' },
  { id: 'shiba-inu', name: 'Shiba Inu', symbol: 'SHIB', color: '#FFA500' },
  { id: 'pepe', name: 'Pepe', symbol: 'PEPE', color: '#00FF00' },
  { id: 'floki', name: 'Floki', symbol: 'FLOKI', color: '#FF6B6B' },
  { id: 'bonk', name: 'Bonk', symbol: 'BONK', color: '#FF1493' },
]

export default function Home() {
  const [selectedCoins, setSelectedCoins] = useState(['dogecoin', 'shiba-inu', 'pepe'])
  const [selectedCoin, setSelectedCoin] = useState('dogecoin')
  const [predictionDays, setPredictionDays] = useState(7)
  const [coinData, setCoinData] = useState<any>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Generate mock data for all coins
    const data: any = {}
    selectedCoins.forEach(coinId => {
      const rawData = generateMockData(coinId, 365)
      const processedData = addTechnicalIndicators(rawData)
      const prediction = simplePredictionModel(processedData, predictionDays)
      
      data[coinId] = {
        data: processedData,
        prediction: prediction,
        coin: MEMECOINS.find(c => c.id === coinId)
      }
    })
    
    setCoinData(data)
    setLoading(false)
  }, [selectedCoins, predictionDays])

  const handleCoinToggle = (coinId: string) => {
    setSelectedCoins(prev => 
      prev.includes(coinId) 
        ? prev.filter(id => id !== coinId)
        : [...prev, coinId]
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <Rocket className="w-16 h-16 text-blue-600 animate-bounce mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800">Loading Memecoin Data...</h2>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Rocket className="w-8 h-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Memecoin Price Predictor</h1>
            </div>
            <div className="text-sm text-gray-500">
              AI-Powered Analysis & Predictions
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Controls */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Coin Selection */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Memecoins</h3>
              <div className="grid grid-cols-2 gap-3">
                {MEMECOINS.map(coin => (
                  <label key={coin.id} className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedCoins.includes(coin.id)}
                      onChange={() => handleCoinToggle(coin.id)}
                      className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      {coin.name} ({coin.symbol})
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Prediction Settings */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Prediction Settings</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Prediction Days: {predictionDays}
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="30"
                    value={predictionDays}
                    onChange={(e) => setPredictionDays(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {selectedCoins.map(coinId => {
            const data = coinData[coinId]
            if (!data) return null

            return (
              <CoinCard
                key={coinId}
                coin={data.coin}
                prediction={data.prediction}
                isSelected={selectedCoin === coinId}
                onClick={() => setSelectedCoin(coinId)}
              />
            )
          })}
        </div>

        {/* Detailed Analysis */}
        {selectedCoin && coinData[selectedCoin] && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Price Chart */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  {coinData[selectedCoin].coin.name} Price Analysis
                </h3>
                <PriceChart data={coinData[selectedCoin].data} />
              </div>
            </div>

            {/* Prediction Panel */}
            <div className="space-y-6">
              <PredictionCard
                coin={coinData[selectedCoin].coin}
                prediction={coinData[selectedCoin].prediction}
                predictionDays={predictionDays}
              />

              {/* Technical Indicators */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Technical Indicators</h3>
                <div className="space-y-4">
                  {Object.entries(coinData[selectedCoin].prediction.indicators).map(([key, value]: [string, any]) => (
                    <div key={key} className="flex justify-between items-center">
                      <span className="text-sm text-gray-600 capitalize">
                        {key.replace('_', ' ')}
                      </span>
                      <span className="text-sm font-medium text-gray-900">
                        {typeof value === 'number' ? value.toFixed(2) : value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Comparison Table */}
        <div className="mt-8 bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Comparison Table</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Coin
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Current Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Predicted Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Change %
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Risk Level
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Trend
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {selectedCoins.map(coinId => {
                  const data = coinData[coinId]
                  if (!data) return null

                  const changePercent = ((data.prediction.predicted_price - data.prediction.current_price) / data.prediction.current_price) * 100

                  return (
                    <tr key={coinId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="text-sm font-medium text-gray-900">
                            {data.coin.name}
                          </div>
                          <div className="text-sm text-gray-500 ml-2">
                            {data.coin.symbol}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ${data.prediction.current_price.toFixed(6)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ${data.prediction.predicted_price.toFixed(6)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          changePercent >= 0 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {changePercent >= 0 ? (
                            <TrendingUp className="w-3 h-3 mr-1" />
                          ) : (
                            <TrendingDown className="w-3 h-3 mr-1" />
                          )}
                          {changePercent.toFixed(2)}%
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          data.prediction.risk_level === 'LOW' 
                            ? 'bg-green-100 text-green-800'
                            : data.prediction.risk_level === 'MEDIUM'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {data.prediction.risk_level}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          data.prediction.trend === 'Bullish'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {data.prediction.trend === 'Bullish' ? (
                            <TrendingUp className="w-3 h-3 mr-1" />
                          ) : (
                            <TrendingDown className="w-3 h-3 mr-1" />
                          )}
                          {data.prediction.trend}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <div className="flex items-start">
            <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 mr-3 flex-shrink-0" />
            <div>
              <h3 className="text-sm font-medium text-yellow-800 mb-2">Important Disclaimer</h3>
              <p className="text-sm text-yellow-700">
                This tool is for educational and demonstration purposes only. Cryptocurrency investments 
                are highly volatile and risky. The predictions shown are based on simulated data and 
                should not be considered as financial advice. Always do your own research (DYOR) and 
                never invest more than you can afford to lose.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}