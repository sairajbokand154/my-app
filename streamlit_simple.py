import streamlit as st
import pandas as pd
import numpy as np
import plotly.graph_objects as go
import plotly.express as px
from datetime import datetime, timedelta
import warnings
warnings.filterwarnings('ignore')

# Page config
st.set_page_config(
    page_title="Memecoin Price Predictor",
    page_icon="🚀",
    layout="wide"
)

def generate_mock_data(coin_name, days=365):
    """Generate mock cryptocurrency data for demonstration"""
    dates = pd.date_range(end=datetime.now(), periods=days, freq='D')
    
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
    
    # Create DataFrame
    df = pd.DataFrame({
        'timestamp': dates,
        'price': prices,
        'volume': volumes,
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

# Title and description
st.title("🚀 Memecoin Price Predictor")
st.markdown("**Demo Version** - Predict memecoin prices using technical analysis")

# Sidebar
st.sidebar.header("Configuration")

# Coin selection
memecoins = ['dogecoin', 'shiba-inu', 'pepe', 'floki', 'bonk']
selected_coins = st.sidebar.multiselect(
    "Select Memecoins",
    options=memecoins,
    default=['dogecoin', 'shiba-inu', 'pepe']
)

prediction_days = st.sidebar.slider("Prediction Days", 1, 30, 7)

# Main content
if selected_coins:
    st.header("📊 Analysis Results")
    
    # Create columns for metrics
    cols = st.columns(len(selected_coins))
    
    results = {}
    
    # Analyze each selected coin
    for i, coin in enumerate(selected_coins):
        # Generate data and analysis
        df = generate_mock_data(coin)
        df = add_technical_indicators(df)
        df = df.dropna()
        
        prediction = simple_prediction_model(df)
        results[coin] = {'data': df, 'prediction': prediction}
        
        # Display metrics in columns
        with cols[i]:
            st.subheader(f"{coin.upper()}")
            
            # Current price
            st.metric(
                "Current Price",
                f"${prediction['current_price']:.6f}",
                f"{prediction['predicted_change_pct']:+.2f}% (predicted)"
            )
            
            # RSI
            rsi_color = "🔴" if prediction['rsi'] > 70 else "🟢" if prediction['rsi'] < 30 else "🟡"
            st.metric("RSI", f"{prediction['rsi']:.1f} {rsi_color}")
            
            # Trend
            trend_color = "📈" if prediction['trend'] == 'Bullish' else "📉"
            st.metric("Trend", f"{prediction['trend']} {trend_color}")
    
    # Detailed analysis section
    st.header("🔍 Detailed Analysis")
    
    # Coin selector for detailed view
    selected_coin = st.selectbox("Select coin for detailed analysis", selected_coins)
    
    if selected_coin and selected_coin in results:
        df = results[selected_coin]['data']
        prediction = results[selected_coin]['prediction']
        
        # Create tabs for different views
        tab1, tab2, tab3 = st.tabs(["📈 Price Chart", "📊 Technical Indicators", "🔮 Prediction"])
        
        with tab1:
            # Price chart
            recent_df = df.tail(60)
            
            fig = go.Figure()
            
            # Price line
            fig.add_trace(go.Scatter(
                x=recent_df.index,
                y=recent_df['price'],
                mode='lines',
                name='Price',
                line=dict(color='blue', width=2)
            ))
            
            # Moving averages
            fig.add_trace(go.Scatter(
                x=recent_df.index,
                y=recent_df['sma_7'],
                mode='lines',
                name='SMA 7',
                line=dict(color='orange', width=1)
            ))
            
            fig.add_trace(go.Scatter(
                x=recent_df.index,
                y=recent_df['sma_30'],
                mode='lines',
                name='SMA 30',
                line=dict(color='red', width=1)
            ))
            
            fig.update_layout(
                title=f"{selected_coin.upper()} Price History (Last 60 Days)",
                xaxis_title="Date",
                yaxis_title="Price (USD)",
                hovermode='x unified'
            )
            
            st.plotly_chart(fig, use_container_width=True)
        
        with tab2:
            col1, col2 = st.columns(2)
            
            with col1:
                # RSI chart
                fig_rsi = go.Figure()
                fig_rsi.add_trace(go.Scatter(
                    x=recent_df.index,
                    y=recent_df['rsi_14'],
                    mode='lines',
                    name='RSI',
                    line=dict(color='purple')
                ))
                fig_rsi.add_hline(y=70, line_dash="dash", line_color="red", annotation_text="Overbought")
                fig_rsi.add_hline(y=30, line_dash="dash", line_color="green", annotation_text="Oversold")
                fig_rsi.update_layout(
                    title="RSI (14 days)",
                    yaxis_title="RSI",
                    yaxis=dict(range=[0, 100])
                )
                st.plotly_chart(fig_rsi, use_container_width=True)
            
            with col2:
                # Volume chart
                fig_vol = go.Figure()
                fig_vol.add_trace(go.Bar(
                    x=recent_df.index,
                    y=recent_df['volume'],
                    name='Volume',
                    marker_color='lightblue'
                ))
                fig_vol.update_layout(
                    title="Trading Volume",
                    yaxis_title="Volume"
                )
                st.plotly_chart(fig_vol, use_container_width=True)
        
        with tab3:
            # Prediction details
            col1, col2 = st.columns(2)
            
            with col1:
                st.subheader("📊 Current Analysis")
                st.write(f"**Current Price:** ${prediction['current_price']:.6f}")
                st.write(f"**RSI:** {prediction['rsi']:.1f}")
                st.write(f"**Trend:** {prediction['trend']}")
                
                volatility = df['volatility_7d'].iloc[-1]
                if volatility > 0.1:
                    risk = "🔴 HIGH RISK"
                elif volatility > 0.05:
                    risk = "🟡 MEDIUM RISK"
                else:
                    risk = "🟢 LOW RISK"
                
                st.write(f"**Risk Level:** {risk}")
            
            with col2:
                st.subheader("🔮 Prediction")
                st.write(f"**Predicted Price ({prediction_days}d):** ${prediction['predicted_price']:.6f}")
                st.write(f"**Expected Change:** {prediction['predicted_change_pct']:+.2f}%")
                
                # Prediction confidence
                confidence = np.random.uniform(60, 85)
                st.write(f"**Confidence:** {confidence:.1f}%")
    
    # Comparison table
    st.header("📋 Comparison Table")
    
    comparison_data = []
    for coin, result in results.items():
        pred = result['prediction']
        volatility = result['data']['volatility_7d'].iloc[-1]
        
        risk = "HIGH" if volatility > 0.1 else "MED" if volatility > 0.05 else "LOW"
        
        comparison_data.append({
            'Coin': coin.upper(),
            'Current Price': f"${pred['current_price']:.6f}",
            'Predicted Price': f"${pred['predicted_price']:.6f}",
            'Change %': f"{pred['predicted_change_pct']:+.2f}%",
            'RSI': f"{pred['rsi']:.1f}",
            'Trend': pred['trend'],
            'Risk': risk
        })
    
    df_comparison = pd.DataFrame(comparison_data)
    st.dataframe(df_comparison, use_container_width=True)

else:
    st.warning("Please select at least one memecoin to analyze")

# Footer
st.markdown("---")
st.markdown(
    "⚠️ **Disclaimer**: This is a demonstration tool using simulated data. "
    "Cryptocurrency investments are highly risky and volatile. "
    "Always do your own research and never invest more than you can afford to lose."
)

# Sidebar info
st.sidebar.markdown("---")
st.sidebar.markdown("### 📝 About")
st.sidebar.markdown("This is a demo version using simulated data for educational purposes.")
st.sidebar.markdown("### 🔧 Features")
st.sidebar.markdown("- Technical analysis")
st.sidebar.markdown("- Price predictions")
st.sidebar.markdown("- Risk assessment")
st.sidebar.markdown("- Interactive charts")