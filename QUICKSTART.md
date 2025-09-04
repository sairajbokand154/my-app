# 🚀 Memecoin Price Predictor - Quick Start Guide

## ✅ System Status
- ✅ Python installed and working
- ✅ All required packages installed
- ✅ Demo version working
- ⚠️ TensorFlow not available (LSTM models disabled)
- ⚠️ API rate limits (using mock data for demo)

## 🎯 Quick Start Options

### Option 1: Simple Demo (Command Line)
```bash
python simple_demo.py
```
This runs a complete analysis with mock data for 4 memecoins and shows:
- Current price analysis
- Technical indicators (RSI, moving averages)
- 7-day price predictions
- Risk assessment
- Comparison table

### Option 2: Interactive Web Interface
```bash
python -m streamlit run streamlit_simple.py
```
Then open your browser to: http://localhost:8502

Features:
- 📊 Interactive charts and analysis
- 🔮 Real-time predictions
- 📈 Technical indicator visualization
- 📋 Comparison tables
- 🎛️ Configurable parameters

### Option 3: Full System (with Real Data)
To use real cryptocurrency data, you need API keys:

1. Get a free CoinGecko API key: https://www.coingecko.com/en/api
2. Create a `.env` file:
```
COINGECKO_API_KEY=your_api_key_here
```
3. Run the full system:
```bash
python example_usage.py
```

## 📊 What You Can Do

### Analyze Memecoins
- Dogecoin (DOGE)
- Shiba Inu (SHIB)
- Pepe (PEPE)
- Floki (FLOKI)
- Bonk (BONK)

### Technical Analysis
- RSI (Relative Strength Index)
- Moving Averages (7, 14, 30 day)
- Price volatility
- Volume analysis
- Trend identification

### Price Predictions
- 1-30 day forecasts
- Multiple ML models:
  - Random Forest
  - XGBoost
  - LightGBM
  - Linear Regression
  - Support Vector Regression

### Risk Assessment
- Volatility-based risk scoring
- Market condition analysis
- Investment recommendations

## 🔧 Troubleshooting

### TensorFlow Issues
If you see "TensorFlow not available":
1. This is normal - LSTM models are disabled but other models work fine
2. To fix: Enable Windows Long Path support or use WSL

### API Rate Limits
If you see "429 Too Many Requests":
1. The demo uses mock data automatically
2. Get a CoinGecko API key for real data
3. Add delays between API calls

### Missing Packages
If you get import errors:
```bash
python -m pip install package_name
```

## 📈 Example Output

```
🚀 Analyzing DOGECOIN
==================================================
📊 Current Analysis:
  Current Price: $0.865509
  RSI (14): 62.2
  Trend: Bullish
  7-day Volatility: 2.89%

🔮 7-Day Prediction:
  Predicted Price: $0.909485
  Expected Change: +5.08%
  Risk Level: 🟢 LOW RISK
```

## ⚠️ Important Disclaimers

- **This is for educational purposes only**
- **Not financial advice**
- **Memecoins are extremely volatile and risky**
- **Never invest more than you can afford to lose**
- **Always do your own research (DYOR)**

## 🎯 Next Steps

1. **Try the demo**: Run `python simple_demo.py`
2. **Explore the web interface**: Run `streamlit run streamlit_simple.py`
3. **Get real data**: Set up API keys for live data
4. **Customize**: Modify parameters in `config.py`
5. **Extend**: Add new coins or indicators

## 📚 Files Overview

- `simple_demo.py` - Command line demo
- `streamlit_simple.py` - Web interface
- `predictor.py` - Main prediction system
- `models.py` - Machine learning models
- `data_collector.py` - Data fetching
- `feature_engineer.py` - Technical indicators
- `config.py` - Configuration settings

## 🚀 Ready to Start?

Choose your preferred option and start analyzing memecoins!

```bash
# Quick demo
python simple_demo.py

# Web interface  
python -m streamlit run streamlit_simple.py
```

Happy trading! 🌙