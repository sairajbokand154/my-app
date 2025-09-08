'use client'

import React, { useState, useEffect } from 'react'
import { DollarSign, TrendingUp, TrendingDown, Calculator, PieChart } from 'lucide-react'

interface PortfolioSimulatorProps {
  coinData: any
  selectedCoins: string[]
}

export default function PortfolioSimulator({ coinData, selectedCoins }: PortfolioSimulatorProps) {
  const [investment, setInvestment] = useState(1000)
  const [allocation, setAllocation] = useState<{ [key: string]: number }>({})
  const [results, setResults] = useState<any>(null)

  useEffect(() => {
    // Initialize equal allocation
    const equalAllocation = 100 / selectedCoins.length
    const newAllocation: { [key: string]: number } = {}
    selectedCoins.forEach(coin => {
      newAllocation[coin] = equalAllocation
    })
    setAllocation(newAllocation)
  }, [selectedCoins])

  useEffect(() => {
    calculateResults()
  }, [investment, allocation, coinData])

  const calculateResults = () => {
    if (!coinData || Object.keys(allocation).length === 0) return

    const portfolioResults: any = {
      totalInvestment: investment,
      positions: [],
      totalCurrentValue: 0,
      totalPredictedValue: 0,
      totalReturn: 0,
      totalReturnPercent: 0
    }

    selectedCoins.forEach(coinId => {
      const coin = coinData[coinId]
      if (!coin || !allocation[coinId]) return

      const allocationAmount = (investment * allocation[coinId]) / 100
      const shares = allocationAmount / coin.prediction.current_price
      const currentValue = shares * coin.prediction.current_price
      const predictedValue = shares * coin.prediction.predicted_price
      const returnAmount = predictedValue - currentValue
      const returnPercent = (returnAmount / currentValue) * 100

      portfolioResults.positions.push({
        coinId,
        coin: coin.coin,
        allocation: allocation[coinId],
        allocationAmount,
        shares,
        currentPrice: coin.prediction.current_price,
        predictedPrice: coin.prediction.predicted_price,
        currentValue,
        predictedValue,
        returnAmount,
        returnPercent,
        accuracy: coin.prediction.accuracy
      })

      portfolioResults.totalCurrentValue += currentValue
      portfolioResults.totalPredictedValue += predictedValue
    })

    portfolioResults.totalReturn = portfolioResults.totalPredictedValue - portfolioResults.totalCurrentValue
    portfolioResults.totalReturnPercent = (portfolioResults.totalReturn / portfolioResults.totalCurrentValue) * 100

    setResults(portfolioResults)
  }

  const handleAllocationChange = (coinId: string, value: number) => {
    const newAllocation = { ...allocation, [coinId]: value }
    
    // Ensure total doesn't exceed 100%
    const total = Object.values(newAllocation).reduce((sum, val) => sum + val, 0)
    if (total <= 100) {
      setAllocation(newAllocation)
    }
  }

  const resetToEqual = () => {
    const equalAllocation = 100 / selectedCoins.length
    const newAllocation: { [key: string]: number } = {}
    selectedCoins.forEach(coin => {
      newAllocation[coin] = equalAllocation
    })
    setAllocation(newAllocation)
  }

  if (!results) return null

  const totalAllocation = Object.values(allocation).reduce((sum, val) => sum + val, 0)

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <Calculator className="w-5 h-5 text-blue-500" />
          <h3 className="text-lg font-semibold text-gray-900">Portfolio Simulator</h3>
        </div>
        <button
          onClick={resetToEqual}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          Reset to Equal
        </button>
      </div>

      {/* Investment Amount */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Investment Amount
        </label>
        <div className="relative">
          <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="number"
            value={investment}
            onChange={(e) => setInvestment(Number(e.target.value))}
            className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            min="100"
            step="100"
          />
        </div>
      </div>

      {/* Allocation Sliders */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-medium text-gray-700">Portfolio Allocation</h4>
          <span className={`text-sm ${totalAllocation === 100 ? 'text-green-600' : 'text-red-600'}`}>
            {totalAllocation.toFixed(1)}%
          </span>
        </div>
        
        <div className="space-y-4">
          {selectedCoins.map(coinId => {
            const coin = coinData[coinId]
            if (!coin) return null

            return (
              <div key={coinId} className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 w-24">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: coin.coin.color }}
                  />
                  <span className="text-sm font-medium">{coin.coin.symbol}</span>
                </div>
                <div className="flex-1">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={allocation[coinId] || 0}
                    onChange={(e) => handleAllocationChange(coinId, Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
                <div className="w-16 text-right">
                  <span className="text-sm font-medium">{(allocation[coinId] || 0).toFixed(1)}%</span>
                </div>
                <div className="w-20 text-right">
                  <span className="text-sm text-gray-600">
                    ${((investment * (allocation[coinId] || 0)) / 100).toFixed(0)}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Results Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="text-sm text-gray-600">Current Value</div>
          <div className="text-lg font-bold text-gray-900">
            ${results.totalCurrentValue.toFixed(2)}
          </div>
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="text-sm text-gray-600">Predicted Value</div>
          <div className="text-lg font-bold text-gray-900">
            ${results.totalPredictedValue.toFixed(2)}
          </div>
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="text-sm text-gray-600">Expected Return</div>
          <div className={`text-lg font-bold ${results.totalReturn >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            ${results.totalReturn.toFixed(2)}
          </div>
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="text-sm text-gray-600">Return %</div>
          <div className={`text-lg font-bold flex items-center ${results.totalReturnPercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {results.totalReturnPercent >= 0 ? (
              <TrendingUp className="w-4 h-4 mr-1" />
            ) : (
              <TrendingDown className="w-4 h-4 mr-1" />
            )}
            {results.totalReturnPercent.toFixed(2)}%
          </div>
        </div>
      </div>

      {/* Detailed Positions */}
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider py-2">Coin</th>
              <th className="text-right text-xs font-medium text-gray-500 uppercase tracking-wider py-2">Allocation</th>
              <th className="text-right text-xs font-medium text-gray-500 uppercase tracking-wider py-2">Shares</th>
              <th className="text-right text-xs font-medium text-gray-500 uppercase tracking-wider py-2">Current</th>
              <th className="text-right text-xs font-medium text-gray-500 uppercase tracking-wider py-2">Predicted</th>
              <th className="text-right text-xs font-medium text-gray-500 uppercase tracking-wider py-2">Return</th>
              <th className="text-right text-xs font-medium text-gray-500 uppercase tracking-wider py-2">Accuracy</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {results.positions.map((position: any) => (
              <tr key={position.coinId} className="hover:bg-gray-50">
                <td className="py-2">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: position.coin.color }}
                    />
                    <span className="text-sm font-medium">{position.coin.name}</span>
                  </div>
                </td>
                <td className="text-right py-2 text-sm">{position.allocation.toFixed(1)}%</td>
                <td className="text-right py-2 text-sm">{position.shares.toFixed(2)}</td>
                <td className="text-right py-2 text-sm">${position.currentValue.toFixed(2)}</td>
                <td className="text-right py-2 text-sm">${position.predictedValue.toFixed(2)}</td>
                <td className={`text-right py-2 text-sm ${position.returnAmount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {position.returnAmount >= 0 ? '+' : ''}${position.returnAmount.toFixed(2)}
                </td>
                <td className="text-right py-2 text-sm">
                  {position.accuracy?.rating || '🟡 GOOD'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
        <p className="text-xs text-blue-700">
          <strong>Disclaimer:</strong> This is a simulation based on current predictions. 
          Actual results may vary significantly. Cryptocurrency investments are highly risky.
        </p>
      </div>
    </div>
  )
}