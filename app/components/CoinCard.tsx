'use client'

import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react'

interface CoinCardProps {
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
    risk_level: string
  }
  isSelected: boolean
  onClick: () => void
}

export default function CoinCard({ coin, prediction, isSelected, onClick }: CoinCardProps) {
  const changePercent = ((prediction.predicted_price - prediction.current_price) / prediction.current_price) * 100
  const isPositive = changePercent >= 0

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-lg shadow-sm p-6 cursor-pointer card-hover border-2 transition-all ${
        isSelected ? 'border-blue-500 ring-2 ring-blue-200' : 'border-transparent hover:border-gray-200'
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div 
            className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
            style={{ backgroundColor: coin.color }}
          >
            {coin.symbol.slice(0, 2)}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{coin.name}</h3>
            <p className="text-sm text-gray-500">{coin.symbol}</p>
          </div>
        </div>
        <div className={`p-2 rounded-full ${isPositive ? 'bg-green-100' : 'bg-red-100'}`}>
          {isPositive ? (
            <TrendingUp className={`w-5 h-5 ${isPositive ? 'text-green-600' : 'text-red-600'}`} />
          ) : (
            <TrendingDown className={`w-5 h-5 ${isPositive ? 'text-green-600' : 'text-red-600'}`} />
          )}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Current Price</span>
          <span className="text-lg font-semibold text-gray-900">
            ${prediction.current_price.toFixed(6)}
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Predicted Price</span>
          <span className="text-lg font-semibold text-gray-900">
            ${prediction.predicted_price.toFixed(6)}
          </span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600">Expected Change</span>
          <span className={`text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {isPositive ? '+' : ''}{changePercent.toFixed(2)}%
          </span>
        </div>

        <div className="flex justify-between items-center pt-2 border-t border-gray-100">
          <span className="text-sm text-gray-600">Risk Level</span>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            prediction.risk_level === 'LOW' 
              ? 'bg-green-100 text-green-800'
              : prediction.risk_level === 'MEDIUM'
              ? 'bg-yellow-100 text-yellow-800'
              : 'bg-red-100 text-red-800'
          }`}>
            {prediction.risk_level}
          </span>
        </div>
      </div>
    </div>
  )
}