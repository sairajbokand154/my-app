'use client'

import { TrendingUp, TrendingDown, Target, Activity, AlertCircle } from 'lucide-react'

interface PredictionCardProps {
  coin: {
    name: string
    symbol: string
    color: string
  }
  prediction: {
    current_price: number
    predicted_price: number
    trend: string
    risk_level: string
    confidence: number
    indicators: {
      rsi: number
      volatility: number
    }
  }
  predictionDays: number
}

export default function PredictionCard({ coin, prediction, predictionDays }: PredictionCardProps) {
  const changePercent = ((prediction.predicted_price - prediction.current_price) / prediction.current_price) * 100
  const isPositive = changePercent >= 0

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">
          {coin.name} Prediction
        </h3>
        <div className={`p-2 rounded-full ${isPositive ? 'bg-green-100' : 'bg-red-100'}`}>
          <Target className={`w-5 h-5 ${isPositive ? 'text-green-600' : 'text-red-600'}`} />
        </div>
      </div>

      <div className="space-y-4">
        {/* Current Price */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Current Price</span>
            <span className="text-xl font-bold text-gray-900">
              ${prediction.current_price.toFixed(6)}
            </span>
          </div>
        </div>

        {/* Predicted Price */}
        <div className={`rounded-lg p-4 ${isPositive ? 'bg-green-50' : 'bg-red-50'}`}>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-600">
              Predicted Price ({predictionDays}d)
            </span>
            <span className={`text-xl font-bold ${isPositive ? 'text-green-700' : 'text-red-700'}`}>
              ${prediction.predicted_price.toFixed(6)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Expected Change</span>
            <div className="flex items-center space-x-1">
              {isPositive ? (
                <TrendingUp className="w-4 h-4 text-green-600" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-600" />
              )}
              <span className={`text-sm font-medium ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                {isPositive ? '+' : ''}{changePercent.toFixed(2)}%
              </span>
            </div>
          </div>
        </div>

        {/* Confidence & Risk */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {prediction.confidence.toFixed(0)}%
            </div>
            <div className="text-sm text-gray-600">Confidence</div>
          </div>
          <div className="text-center">
            <div className={`text-2xl font-bold ${
              prediction.risk_level === 'LOW' 
                ? 'text-green-600'
                : prediction.risk_level === 'MEDIUM'
                ? 'text-yellow-600'
                : 'text-red-600'
            }`}>
              {prediction.risk_level}
            </div>
            <div className="text-sm text-gray-600">Risk Level</div>
          </div>
        </div>

        {/* Market Indicators */}
        <div className="border-t border-gray-200 pt-4">
          <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center">
            <Activity className="w-4 h-4 mr-2" />
            Market Indicators
          </h4>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">RSI (14)</span>
              <span className={`text-sm font-medium ${
                prediction.indicators.rsi > 70 
                  ? 'text-red-600' 
                  : prediction.indicators.rsi < 30 
                  ? 'text-green-600' 
                  : 'text-gray-900'
              }`}>
                {prediction.indicators.rsi.toFixed(1)}
                {prediction.indicators.rsi > 70 && ' (Overbought)'}
                {prediction.indicators.rsi < 30 && ' (Oversold)'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Volatility (7d)</span>
              <span className="text-sm font-medium text-gray-900">
                {(prediction.indicators.volatility * 100).toFixed(2)}%
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Trend</span>
              <span className={`text-sm font-medium flex items-center ${
                prediction.trend === 'Bullish' ? 'text-green-600' : 'text-red-600'
              }`}>
                {prediction.trend === 'Bullish' ? (
                  <TrendingUp className="w-3 h-3 mr-1" />
                ) : (
                  <TrendingDown className="w-3 h-3 mr-1" />
                )}
                {prediction.trend}
              </span>
            </div>
          </div>
        </div>

        {/* Warning */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <div className="flex items-start">
            <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5 mr-2 flex-shrink-0" />
            <p className="text-xs text-yellow-700">
              This prediction is based on technical analysis of simulated data. 
              Actual market conditions may vary significantly.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}