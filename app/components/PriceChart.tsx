'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface PriceChartProps {
  data: Array<{
    timestamp: string
    price: number
    sma_7: number
    sma_30: number
    volume: number
  }>
}

export default function PriceChart({ data }: PriceChartProps) {
  // Get last 60 days of data for the chart
  const chartData = data.slice(-60).map(item => ({
    date: new Date(item.timestamp).toLocaleDateString(),
    price: item.price,
    sma7: item.sma_7,
    sma30: item.sma_30,
  }))

  return (
    <div className="h-96">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis 
            dataKey="date" 
            stroke="#666"
            fontSize={12}
            tickFormatter={(value) => {
              const date = new Date(value)
              return `${date.getMonth() + 1}/${date.getDate()}`
            }}
          />
          <YAxis 
            stroke="#666"
            fontSize={12}
            tickFormatter={(value) => `$${value.toFixed(4)}`}
          />
          <Tooltip 
            formatter={(value: number, name: string) => [
              `$${value.toFixed(6)}`,
              name === 'price' ? 'Price' : name === 'sma7' ? 'SMA 7' : 'SMA 30'
            ]}
            labelFormatter={(label) => `Date: ${label}`}
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}
          />
          <Legend />
          <Line 
            type="monotone" 
            dataKey="price" 
            stroke="#3b82f6" 
            strokeWidth={2}
            dot={false}
            name="Price"
          />
          <Line 
            type="monotone" 
            dataKey="sma7" 
            stroke="#f59e0b" 
            strokeWidth={1}
            dot={false}
            strokeDasharray="5 5"
            name="SMA 7"
          />
          <Line 
            type="monotone" 
            dataKey="sma30" 
            stroke="#ef4444" 
            strokeWidth={1}
            dot={false}
            strokeDasharray="5 5"
            name="SMA 30"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}