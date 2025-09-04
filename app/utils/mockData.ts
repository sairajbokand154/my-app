// Mock data generation utilities for the memecoin predictor

export interface CoinData {
  timestamp: string
  price: number
  volume: number
  sma_7?: number
  sma_14?: number
  sma_30?: number
  rsi_14?: number
  price_change_1d?: number
  price_change_7d?: number
  volatility_7d?: number
}

export interface Prediction {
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

export function generateMockData(coinName: string, days: number = 365): CoinData[] {
  const data: CoinData[] = []
  const endDate = new Date()
  
  // Use coin name to generate consistent but different data for each coin
  const seed = hashCode(coinName)
  const rng = seededRandom(seed)
  
  // Base price varies by coin
  let basePrice = 0.1 + (rng() * 0.9) // Between 0.1 and 1.0
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(endDate)
    date.setDate(date.getDate() - i)
    
    // Generate price with trend and volatility
    const trend = i < days / 2 ? 0.0002 : -0.0001 // Slight upward trend, then downward
    const volatility = 0.05 // 5% daily volatility
    const dailyReturn = (rng() - 0.5) * 2 * volatility + trend
    
    basePrice = Math.max(basePrice * (1 + dailyReturn), 0.00001)
    
    // Generate volume (log-normal distribution)
    const volume = Math.exp(15 + rng() * 2) // Large numbers for volume
    
    data.push({
      timestamp: date.toISOString(),
      price: basePrice,
      volume: volume
    })
  }
  
  return data
}

export function addTechnicalIndicators(data: CoinData[]): CoinData[] {
  const result = [...data]
  
  // Calculate Simple Moving Averages
  for (let i = 0; i < result.length; i++) {
    // SMA 7
    if (i >= 6) {
      const sum7 = result.slice(i - 6, i + 1).reduce((sum, item) => sum + item.price, 0)
      result[i].sma_7 = sum7 / 7
    }
    
    // SMA 14
    if (i >= 13) {
      const sum14 = result.slice(i - 13, i + 1).reduce((sum, item) => sum + item.price, 0)
      result[i].sma_14 = sum14 / 14
    }
    
    // SMA 30
    if (i >= 29) {
      const sum30 = result.slice(i - 29, i + 1).reduce((sum, item) => sum + item.price, 0)
      result[i].sma_30 = sum30 / 30
    }
    
    // Price changes
    if (i > 0) {
      result[i].price_change_1d = (result[i].price - result[i - 1].price) / result[i - 1].price
    }
    
    if (i >= 7) {
      result[i].price_change_7d = (result[i].price - result[i - 7].price) / result[i - 7].price
    }
  }
  
  // Calculate RSI
  for (let i = 14; i < result.length; i++) {
    let gains = 0
    let losses = 0
    
    for (let j = i - 13; j <= i; j++) {
      const change = result[j].price_change_1d || 0
      if (change > 0) {
        gains += change
      } else {
        losses += Math.abs(change)
      }
    }
    
    const avgGain = gains / 14
    const avgLoss = losses / 14
    const rs = avgGain / (avgLoss || 0.0001) // Avoid division by zero
    result[i].rsi_14 = 100 - (100 / (1 + rs))
  }
  
  // Calculate volatility (7-day rolling standard deviation)
  for (let i = 7; i < result.length; i++) {
    const returns = result.slice(i - 6, i + 1).map(item => item.price_change_1d || 0)
    const mean = returns.reduce((sum, ret) => sum + ret, 0) / returns.length
    const variance = returns.reduce((sum, ret) => sum + Math.pow(ret - mean, 2), 0) / returns.length
    result[i].volatility_7d = Math.sqrt(variance)
  }
  
  return result
}

export function simplePredictionModel(data: CoinData[], predictionDays: number = 7): Prediction {
  const latest = data[data.length - 1]
  const currentPrice = latest.price
  const sma7 = latest.sma_7 || currentPrice
  const sma30 = latest.sma_30 || currentPrice
  const rsi = latest.rsi_14 || 50
  const volatility = latest.volatility_7d || 0.05
  
  // Simple prediction logic based on technical indicators
  let predictedChange = 0
  
  if (sma7 > sma30 && rsi < 70) {
    // Bullish signal
    predictedChange = 0.05 + (Math.random() * 0.15) // 5-20% increase
  } else if (sma7 < sma30 && rsi > 30) {
    // Bearish signal
    predictedChange = -0.15 + (Math.random() * 0.10) // 5-15% decrease
  } else {
    // Neutral
    predictedChange = -0.05 + (Math.random() * 0.10) // -5% to +5%
  }
  
  // Adjust for prediction timeframe
  predictedChange *= (predictionDays / 7)
  
  const predictedPrice = currentPrice * (1 + predictedChange)
  
  // Determine risk level based on volatility
  let riskLevel = 'LOW'
  if (volatility > 0.1) {
    riskLevel = 'HIGH'
  } else if (volatility > 0.05) {
    riskLevel = 'MEDIUM'
  }
  
  // Generate confidence score
  const confidence = 60 + Math.random() * 25 // 60-85%
  
  return {
    current_price: currentPrice,
    predicted_price: predictedPrice,
    trend: sma7 > sma30 ? 'Bullish' : 'Bearish',
    risk_level: riskLevel,
    confidence: confidence,
    indicators: {
      rsi: rsi,
      volatility: volatility
    }
  }
}

// Utility functions
function hashCode(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32-bit integer
  }
  return Math.abs(hash)
}

function seededRandom(seed: number) {
  let state = seed
  return function() {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}