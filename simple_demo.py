#!/usr/bin/env python3
"""
Simple demo of the Memecoin Price Predictor without external API dependencies
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
from datetime import datetime, timedelta
import warnings
warnings.filterwarnings('ignore')

def generate_mock_data(coin_name, days=365):
    """Generate mock cryptocurrency data for demonstration"""
    dates = pd.date_range(end=datetime.now(), periods=days, freq='D')
    
    # Generate realistic-looking price data with volatility
    # Use different seed for each coin
    seed = hash(coin_name) % 1000
    np.random.seed(seed)
    
    # Start with a base price
    base_price = np.random.uniform(0.0001, 1.0)
    
    # Generate price movements with trend and volatility
    returns = np.random.normal(0.001, 0.05, days)  # Daily returns
    prices = [base_price]
    
    for i in range(1, days):
        # Add some trend and mean reversion
        trend = 0.0002 if i < days/2 else -0.0001
        price_change = returns[i] + trend
        new_price = prices[-1] * (1 + price_change)
        prices.append(max(new_price, 0.00001))  # Prevent negative prices
    
    # Generate volume data
    volumes = np.random.lognormal(15, 1, days)
    
    # Generate market cap
    market_caps = np.array(prices) * np.random.uniform(1e9, 1e12, days)
    
    # Create DataFrame
    df = pd.DataFrame({
        'timestamp': dates,
        'price': prices,
        'volume': volumes,
        'market_cap': market_caps,
        'coin_id': coin_name
    })
    
    df.set_index('timestamp', inplace=True)
    return df

def add_technical_indicators(df):
    """Add basic technical indicators"""
    # Simple Moving Averages
    df['sma_7'] = df['price'].rolling(window=7).mean()
    df['sma_14'] = df['price'].rolling(window=14).mean()
    df['sma_30'] = df['price'].rolling(window=30).mean()
    
    # RSI calculation
    delta = df['price'].diff()
    gain = (delta.where(delta > 0, 0)).rolling(window=14).mean()
    loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
    rs = gain / loss
    df['rsi_14'] = 100 - (100 / (1 + rs))
    
    # Price changes
    df['price_change_1d'] = df['price'].pct_change(1)
    df['price_change_7d'] = df['price'].pct_change(7)
    
    # Volatility
    df['volatility_7d'] = df['price_change_1d'].rolling(window=7).std()
    
    return df

def simple_prediction_model(df):
    """Simple prediction model using moving averages"""
    # Use last 30 days for prediction
    recent_data = df.tail(30)
    
    current_price = df['price'].iloc[-1]
    sma_7 = df['sma_7'].iloc[-1]
    sma_30 = df['sma_30'].iloc[-1]
    rsi = df['rsi_14'].iloc[-1]
    
    # Simple prediction logic
    if sma_7 > sma_30 and rsi < 70:
        # Bullish signal
        predicted_change = np.random.uniform(0.05, 0.20)  # 5-20% increase
    elif sma_7 < sma_30 and rsi > 30:
        # Bearish signal
        predicted_change = np.random.uniform(-0.15, -0.05)  # 5-15% decrease
    else:
        # Neutral
        predicted_change = np.random.uniform(-0.05, 0.05)  # -5% to +5%
    
    predicted_price = current_price * (1 + predicted_change)
    
    return {
        'current_price': current_price,
        'predicted_price': predicted_price,
        'predicted_change_pct': predicted_change * 100,
        'rsi': rsi,
        'trend': 'Bullish' if sma_7 > sma_30 else 'Bearish'
    }

def analyze_memecoin(coin_name):
    """Complete analysis for a memecoin"""
    print(f"\n🚀 Analyzing {coin_name.upper()}")
    print("=" * 50)
    
    # Generate mock data
    df = generate_mock_data(coin_name)
    
    # Add technical indicators
    df = add_technical_indicators(df)
    
    # Remove NaN values
    df = df.dropna()
    
    # Make prediction
    prediction = simple_prediction_model(df)
    
    # Display results
    print(f"📊 Current Analysis:")
    print(f"  Current Price: ${prediction['current_price']:.6f}")
    print(f"  RSI (14): {prediction['rsi']:.1f}")
    print(f"  Trend: {prediction['trend']}")
    print(f"  7-day Volatility: {df['volatility_7d'].iloc[-1]*100:.2f}%")
    
    print(f"\n🔮 7-Day Prediction:")
    print(f"  Predicted Price: ${prediction['predicted_price']:.6f}")
    print(f"  Expected Change: {prediction['predicted_change_pct']:+.2f}%")
    
    # Risk assessment
    volatility = df['volatility_7d'].iloc[-1]
    if volatility > 0.1:
        risk = "🔴 HIGH RISK"
    elif volatility > 0.05:
        risk = "🟡 MEDIUM RISK"
    else:
        risk = "🟢 LOW RISK"
    
    print(f"  Risk Level: {risk}")
    
    return df, prediction

def plot_analysis(coin_name, df):
    """Create analysis plots"""
    fig, axes = plt.subplots(2, 2, figsize=(15, 10))
    fig.suptitle(f'{coin_name.upper()} Technical Analysis', fontsize=16)
    
    # Price and moving averages
    recent_df = df.tail(60)
    axes[0, 0].plot(recent_df.index, recent_df['price'], label='Price', linewidth=2)
    axes[0, 0].plot(recent_df.index, recent_df['sma_7'], label='SMA 7', alpha=0.7)
    axes[0, 0].plot(recent_df.index, recent_df['sma_30'], label='SMA 30', alpha=0.7)
    axes[0, 0].set_title('Price & Moving Averages')
    axes[0, 0].legend()
    axes[0, 0].grid(True, alpha=0.3)
    
    # Volume
    axes[0, 1].bar(recent_df.index, recent_df['volume'], alpha=0.7, color='orange')
    axes[0, 1].set_title('Trading Volume')
    axes[0, 1].grid(True, alpha=0.3)
    
    # RSI
    axes[1, 0].plot(recent_df.index, recent_df['rsi_14'], color='purple')
    axes[1, 0].axhline(y=70, color='red', linestyle='--', alpha=0.5, label='Overbought')
    axes[1, 0].axhline(y=30, color='green', linestyle='--', alpha=0.5, label='Oversold')
    axes[1, 0].set_title('RSI Indicator')
    axes[1, 0].set_ylim(0, 100)
    axes[1, 0].legend()
    axes[1, 0].grid(True, alpha=0.3)
    
    # Price changes
    axes[1, 1].hist(df['price_change_1d'].dropna(), bins=30, alpha=0.7, color='lightblue')
    axes[1, 1].set_title('Daily Price Change Distribution')
    axes[1, 1].set_xlabel('Daily Return')
    axes[1, 1].grid(True, alpha=0.3)
    
    plt.tight_layout()
    plt.show()
    
    return fig

def main():
    """Main demo function"""
    print("🎯 Memecoin Price Predictor - Demo Version")
    print("=" * 60)
    print("📝 Note: This demo uses simulated data for demonstration purposes")
    
    # Popular memecoins to analyze
    memecoins = ['dogecoin', 'shiba-inu', 'pepe', 'floki']
    
    results = {}
    
    # Analyze each coin
    for coin in memecoins:
        df, prediction = analyze_memecoin(coin)
        results[coin] = {'data': df, 'prediction': prediction}
    
    # Summary comparison
    print(f"\n📊 MEMECOIN COMPARISON SUMMARY")
    print("=" * 60)
    print(f"{'Coin':<12} {'Current Price':<15} {'Predicted':<15} {'Change %':<10} {'Risk'}")
    print("-" * 70)
    
    for coin, result in results.items():
        pred = result['prediction']
        volatility = result['data']['volatility_7d'].iloc[-1]
        
        if volatility > 0.1:
            risk = "HIGH"
        elif volatility > 0.05:
            risk = "MED"
        else:
            risk = "LOW"
        
        print(f"{coin:<12} ${pred['current_price']:<14.6f} ${pred['predicted_price']:<14.6f} "
              f"{pred['predicted_change_pct']:>+7.2f}% {risk}")
    
    print(f"\n💡 Investment Insights:")
    print(f"• Memecoins are highly volatile and speculative")
    print(f"• Never invest more than you can afford to lose")
    print(f"• This is a demonstration - not financial advice")
    print(f"• Always do your own research (DYOR)")
    
    # Create a plot for the first coin
    if memecoins:
        print(f"\n📈 Generating chart for {memecoins[0].upper()}...")
        try:
            plot_analysis(memecoins[0], results[memecoins[0]]['data'])
        except Exception as e:
            print(f"Chart generation skipped: {e}")
    
    print(f"\n✅ Demo completed successfully!")
    print(f"🔧 To use real data, configure API keys in config.py")

if __name__ == "__main__":
    main()