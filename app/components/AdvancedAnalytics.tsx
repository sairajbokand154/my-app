'use client'

import React, { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ScatterChart, Scatter, Cell } from 'recharts'
import { TrendingUp, TrendingDown, Activity, Target, Zap, Brain } from 'lucide-react'

interface AdvancedAnalyticsProps {
    coinData: any
    selectedCoins: string[]
}

export default function AdvancedAnalytics({ coinData, selectedCoins }: AdvancedAnalyticsProps) {
    const [correlationData, setCorrelationData] = useState<any[]>([])
    const [sentimentData, setSentimentData] = useState<any[]>([])
    const [riskMetrics, setRiskMetrics] = useState<any>(null)

    useEffect(() => {
        if (coinData && Object.keys(coinData).length > 0) {
            calculateCorrelations()
            generateSentimentData()
            calculateRiskMetrics()
        }
    }, [coinData, selectedCoins])

    const calculateCorrelations = () => {
        const correlations: any[] = []

        selectedCoins.forEach((coin1, i) => {
            selectedCoins.forEach((coin2, j) => {
                if (i < j && coinData[coin1] && coinData[coin2]) {
                    // Simulate correlation based on market cap and volatility
                    const vol1 = coinData[coin1].prediction.indicators.volatility
                    const vol2 = coinData[coin2].prediction.indicators.volatility
                    const change1 = coinData[coin1].prediction.indicators.change_24h
                    const change2 = coinData[coin2].prediction.indicators.change_24h

                    // Simple correlation simulation
                    const correlation = Math.max(-1, Math.min(1,
                        (change1 * change2) / (Math.abs(change1) + Math.abs(change2) + 1) +
                        (Math.random() - 0.5) * 0.4
                    ))

                    correlations.push({
                        pair: `${coinData[coin1].coin.symbol}-${coinData[coin2].coin.symbol}`,
                        coin1: coinData[coin1].coin.name,
                        coin2: coinData[coin2].coin.name,
                        correlation: correlation,
                        strength: Math.abs(correlation) > 0.7 ? 'Strong' : Math.abs(correlation) > 0.3 ? 'Moderate' : 'Weak'
                    })
                }
            })
        })

        setCorrelationData(correlations)
    }

    const generateSentimentData = () => {
        const sentiment = selectedCoins.map(coinId => {
            const coin = coinData[coinId]
            if (!coin) return null

            // Simulate sentiment based on price change and volatility
            const change24h = coin.prediction.indicators.change_24h
            const volatility = coin.prediction.indicators.volatility

            let sentiment_score = 50 // Neutral
            if (change24h > 5) sentiment_score += 20
            else if (change24h < -5) sentiment_score -= 20

            if (volatility > 10) sentiment_score -= 10 // High volatility = negative sentiment

            sentiment_score += (Math.random() - 0.5) * 20 // Add some randomness
            sentiment_score = Math.max(0, Math.min(100, sentiment_score))

            return {
                coin: coin.coin.name,
                symbol: coin.coin.symbol,
                sentiment: sentiment_score,
                sentiment_label: sentiment_score > 70 ? 'Very Bullish' :
                    sentiment_score > 55 ? 'Bullish' :
                        sentiment_score > 45 ? 'Neutral' :
                            sentiment_score > 30 ? 'Bearish' : 'Very Bearish',
                social_mentions: Math.floor(Math.random() * 10000) + 1000,
                news_sentiment: Math.floor(Math.random() * 40) + 30
            }
        }).filter(Boolean)

        setSentimentData(sentiment)
    }

    const calculateRiskMetrics = () => {
        if (!coinData || selectedCoins.length === 0) return

        const metrics = selectedCoins.map(coinId => {
            const coin = coinData[coinId]
            if (!coin) return null

            const volatility = coin.prediction.indicators.volatility
            const change24h = Math.abs(coin.prediction.indicators.change_24h)
            const marketCap = coin.prediction.indicators.market_cap

            // Calculate risk score (0-100, higher = riskier)
            let riskScore = 0
            riskScore += Math.min(40, volatility * 2) // Volatility component
            riskScore += Math.min(30, change24h) // Recent change component
            riskScore += marketCap < 1000000000 ? 30 : marketCap < 10000000000 ? 15 : 0 // Market cap component

            return {
                coin: coin.coin.name,
                symbol: coin.coin.symbol,
                riskScore: Math.min(100, riskScore),
                volatility: volatility,
                marketCap: marketCap,
                sharpeRatio: Math.max(0, (coin.prediction.indicators.change_7d / volatility) + Math.random() * 0.5),
                maxDrawdown: Math.min(50, volatility * 1.5 + Math.random() * 10)
            }
        }).filter(Boolean)

        setRiskMetrics({
            individual: metrics,
            portfolio: {
                avgRisk: metrics.reduce((sum, m) => sum + m.riskScore, 0) / metrics.length,
                diversification: correlationData.length > 0 ?
                    100 - (correlationData.reduce((sum, c) => sum + Math.abs(c.correlation), 0) / correlationData.length * 100) : 50
            }
        })
    }

    const getRiskColor = (score: number) => {
        if (score < 30) return 'text-green-600'
        if (score < 60) return 'text-yellow-600'
        return 'text-red-600'
    }

    const getSentimentColor = (score: number) => {
        if (score > 70) return 'bg-green-500'
        if (score > 55) return 'bg-green-400'
        if (score > 45) return 'bg-gray-400'
        if (score > 30) return 'bg-red-400'
        return 'bg-red-500'
    }

    return (
        <div className="space-y-6">
            {/* Market Sentiment Analysis */}
            <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center space-x-2 mb-4">
                    <Brain className="w-5 h-5 text-purple-500" />
                    <h3 className="text-lg font-semibold text-gray-900">Market Sentiment Analysis</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-3">Sentiment Scores</h4>
                        <div className="space-y-3">
                            {sentimentData.map(item => (
                                <div key={item.symbol} className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                        <span className="text-sm font-medium">{item.symbol}</span>
                                        <span className="text-xs text-gray-500">{item.sentiment_label}</span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <div className="w-20 bg-gray-200 rounded-full h-2">
                                            <div
                                                className={`h-2 rounded-full ${getSentimentColor(item.sentiment)}`}
                                                style={{ width: `${item.sentiment}%` }}
                                            />
                                        </div>
                                        <span className="text-sm font-medium w-8">{item.sentiment.toFixed(0)}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-3">Social Activity</h4>
                        <div className="h-40">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={sentimentData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="symbol" tick={{ fontSize: 12 }} />
                                    <YAxis tick={{ fontSize: 12 }} />
                                    <Tooltip />
                                    <Bar dataKey="social_mentions" fill="#8884d8" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>

            {/* Correlation Analysis */}
            <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center space-x-2 mb-4">
                    <Activity className="w-5 h-5 text-blue-500" />
                    <h3 className="text-lg font-semibold text-gray-900">Correlation Analysis</h3>
                </div>

                {correlationData.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <h4 className="text-sm font-medium text-gray-700 mb-3">Correlation Matrix</h4>
                            <div className="space-y-2">
                                {correlationData.map((item, index) => (
                                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                        <span className="text-sm font-medium">{item.pair}</span>
                                        <div className="flex items-center space-x-2">
                                            <span className={`text-sm ${item.correlation > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                {item.correlation.toFixed(3)}
                                            </span>
                                            <span className="text-xs text-gray-500">{item.strength}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h4 className="text-sm font-medium text-gray-700 mb-3">Correlation Visualization</h4>
                            <div className="h-40">
                                <ResponsiveContainer width="100%" height="100%">
                                    <ScatterChart data={correlationData}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis type="number" dataKey="correlation" domain={[-1, 1]} tick={{ fontSize: 12 }} />
                                        <YAxis type="category" dataKey="pair" tick={{ fontSize: 10 }} width={80} />
                                        <Tooltip />
                                        <Scatter dataKey="correlation">
                                            {correlationData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.correlation > 0 ? '#10B981' : '#EF4444'} />
                                            ))}
                                        </Scatter>
                                    </ScatterChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                ) : (
                    <p className="text-gray-500 text-center py-8">Select at least 2 coins to see correlation analysis</p>
                )}
            </div>

            {/* Risk Metrics */}
            {riskMetrics && (
                <div className="bg-white rounded-lg shadow-sm p-6">
                    <div className="flex items-center space-x-2 mb-4">
                        <Zap className="w-5 h-5 text-yellow-500" />
                        <h3 className="text-lg font-semibold text-gray-900">Risk Analysis</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                            <h4 className="text-sm font-medium text-gray-700 mb-3">Individual Risk Scores</h4>
                            <div className="space-y-2">
                                {riskMetrics.individual.map((item: any) => (
                                    <div key={item.symbol} className="flex items-center justify-between">
                                        <span className="text-sm font-medium">{item.symbol}</span>
                                        <span className={`text-sm font-bold ${getRiskColor(item.riskScore)}`}>
                                            {item.riskScore.toFixed(0)}/100
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h4 className="text-sm font-medium text-gray-700 mb-3">Portfolio Metrics</h4>
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-sm text-gray-600">Average Risk</span>
                                    <span className={`text-sm font-medium ${getRiskColor(riskMetrics.portfolio.avgRisk)}`}>
                                        {riskMetrics.portfolio.avgRisk.toFixed(1)}/100
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-sm text-gray-600">Diversification</span>
                                    <span className="text-sm font-medium text-green-600">
                                        {riskMetrics.portfolio.diversification.toFixed(1)}%
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div>
                            <h4 className="text-sm font-medium text-gray-700 mb-3">Risk Distribution</h4>
                            <div className="h-32">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={riskMetrics.individual}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="symbol" tick={{ fontSize: 12 }} />
                                        <YAxis tick={{ fontSize: 12 }} />
                                        <Tooltip />
                                        <Bar dataKey="riskScore">
                                            {riskMetrics.individual.map((entry: any, index: number) => (
                                                <Cell key={`cell-${index}`} fill={entry.riskScore < 30 ? '#10B981' : entry.riskScore < 60 ? '#F59E0B' : '#EF4444'} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}