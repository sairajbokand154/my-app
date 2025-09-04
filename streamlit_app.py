import streamlit as st
import pandas as pd
import numpy as np
import plotly.graph_objects as go
import plotly.express as px
from datetime import datetime, timedelta
from predictor import MemecoinPricePrediction
from config import Config

# Page config
st.set_page_config(
    page_title="Memecoin Price Predictor",
    page_icon="🚀",
    layout="wide"
)

# Initialize session state
if 'predictor' not in st.session_state:
    st.session_state.predictor = MemecoinPricePrediction()
    st.session_state.data_loaded = False
    st.session_state.models_trained = False

# Title and description
st.title("🚀 Memecoin Price Predictor")
st.markdown("Predict memecoin prices using machine learning and technical analysis")

# Sidebar
st.sidebar.header("Configuration")

# Coin selection
config = Config()
selected_coins = st.sidebar.multiselect(
    "Select Memecoins",
    options=config.DEFAULT_COINS,
    default=['dogecoin', 'shiba-inu', 'pepe']
)

prediction_days = st.sidebar.slider("Prediction Days", 1, 30, 7)

# Main content
col1, col2 = st.columns([2, 1])

with col1:
    st.header("Data Collection & Model Training")
    
    if st.button("🔄 Collect Data & Train Models", type="primary"):
        if selected_coins:
            with st.spinner("Collecting data..."):
                try:
                    # Collect data
                    st.session_state.predictor.collect_data(selected_coins)
                    st.success(f"✅ Data collected for {len(selected_coins)} coins")
                    
                    # Process data
                    st.session_state.predictor.process_data()
                    st.success("✅ Data processed and features engineered")
                    
                    # Train models
                    st.session_state.predictor.train_models()
                    st.success("✅ Models trained successfully")
                    
                    st.session_state.data_loaded = True
                    st.session_state.models_trained = True
                    
                except Exception as e:
                    st.error(f"❌ Error: {str(e)}")
        else:
            st.warning("Please select at least one coin")

with col2:
    st.header("Quick Stats")
    if st.session_state.data_loaded:
        st.metric("Coins Analyzed", len(selected_coins))
        st.metric("Prediction Days", prediction_days)
        st.metric("Models Trained", "✅" if st.session_state.models_trained else "❌")

# Predictions section
if st.session_state.models_trained:
    st.header("🔮 Price Predictions")
    
    # Coin selection for prediction
    coin_for_prediction = st.selectbox(
        "Select coin for detailed prediction",
        options=selected_coins
    )
    
    if coin_for_prediction:
        col1, col2, col3 = st.columns(3)
        
        try:
            # Get predictions
            predictions = st.session_state.predictor.make_predictions(
                coin_for_prediction, 
                days_ahead=prediction_days
            )
            
            # Get analysis
            analysis = st.session_state.predictor.analyze_coin(coin_for_prediction)
            
            with col1:
                st.metric(
                    "Current Price",
                    f"${predictions['current_price']:.6f}",
                    f"{analysis['price_change_30d']*100:.2f}% (30d)"
                )
            
            with col2:
                ensemble_price = predictions['predicted_prices'].get('ensemble_avg', 0)
                change_pct = ((ensemble_price / predictions['current_price']) - 1) * 100
                st.metric(
                    f"Predicted Price ({prediction_days}d)",
                    f"${ensemble_price:.6f}",
                    f"{change_pct:+.2f}%"
                )
            
            with col3:
                st.metric(
                    "RSI",
                    f"{analysis['rsi_current']:.1f}",
                    "Overbought" if analysis['rsi_current'] > 70 else "Oversold" if analysis['rsi_current'] < 30 else "Neutral"
                )
            
            # Prediction chart
            st.subheader("📊 Model Predictions Comparison")
            
            pred_df = pd.DataFrame([
                {'Model': model, 'Predicted Price': price, 'Change %': ((price / predictions['current_price']) - 1) * 100}
                for model, price in predictions['predicted_prices'].items()
            ])
            
            fig = px.bar(
                pred_df, 
                x='Model', 
                y='Predicted Price',
                color='Change %',
                color_continuous_scale='RdYlGn',
                title=f"{coin_for_prediction.upper()} Price Predictions by Model"
            )
            fig.add_hline(
                y=predictions['current_price'], 
                line_dash="dash", 
                line_color="red",
                annotation_text="Current Price"
            )
            st.plotly_chart(fig, use_container_width=True)
            
            # Historical data chart
            st.subheader("📈 Historical Price Data")
            
            df = st.session_state.predictor.processed_data[coin_for_prediction]
            recent_df = df.tail(60)  # Last 60 days
            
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
                title=f"{coin_for_prediction.upper()} Price History (Last 60 Days)",
                xaxis_title="Date",
                yaxis_title="Price (USD)",
                hovermode='x unified'
            )
            
            st.plotly_chart(fig, use_container_width=True)
            
            # Technical indicators
            col1, col2 = st.columns(2)
            
            with col1:
                st.subheader("📊 RSI Indicator")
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
                st.subheader("📊 Volume Trend")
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
            
        except Exception as e:
            st.error(f"Error generating predictions: {str(e)}")

# Feature importance section
if st.session_state.models_trained:
    st.header("🎯 Feature Importance")
    
    try:
        importance_df = st.session_state.predictor.get_feature_importance()
        
        if importance_df is not None:
            top_features = importance_df.head(15)
            
            fig = px.bar(
                top_features,
                x='importance',
                y='feature',
                orientation='h',
                title="Top 15 Most Important Features"
            )
            fig.update_layout(yaxis={'categoryorder':'total ascending'})
            st.plotly_chart(fig, use_container_width=True)
            
            # Feature importance table
            st.subheader("Feature Importance Table")
            st.dataframe(importance_df.head(20), use_container_width=True)
    
    except Exception as e:
        st.error(f"Error displaying feature importance: {str(e)}")

# Model performance section
if st.session_state.models_trained:
    st.header("🏆 Model Performance")
    
    # This would show model evaluation metrics
    st.info("Model performance metrics would be displayed here after evaluation on test data")

# Footer
st.markdown("---")
st.markdown(
    "⚠️ **Disclaimer**: This tool is for educational purposes only. "
    "Cryptocurrency investments are highly risky and volatile. "
    "Always do your own research and never invest more than you can afford to lose."
)