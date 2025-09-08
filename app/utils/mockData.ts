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
