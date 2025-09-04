# 🚀 Memecoin Price Predictor

A comprehensive machine learning system for predicting memecoin prices using technical analysis, market data, and social sentiment indicators.

## Features

- **Multi-Model Approach**: Uses ensemble of ML models including Random Forest, XGBoost, LightGBM, LSTM, and more
- **Technical Analysis**: 20+ technical indicators including RSI, MACD, Bollinger Bands, moving averages
- **Social Sentiment**: Integration for Twitter mentions, Reddit posts, and sentiment analysis
- **Real-time Data**: Fetches live data from CoinGecko and Binance APIs
- **Interactive Dashboard**: Streamlit web interface for easy visualization and prediction
- **Feature Engineering**: Advanced feature creation including lag features, rolling statistics, and time-based features

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd memecoin-predictor
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Set up environment variables (optional):
Create a `.env` file with your API keys:
```
COINGECKO_API_KEY=your_coingecko_key
BINANCE_API_KEY=your_binance_key
BINANCE_SECRET=your_binance_secret
```

## Quick Start

### Command Line Usage

```python
from predictor import MemecoinPricePrediction

# Initialize predictor
predictor = MemecoinPricePrediction()

# Run full analysis
results = predictor.run_full_analysis(['dogecoin', 'shiba-inu', 'pepe'])

# Make predictions for specific coin
predictions = predictor.make_predictions('dogecoin', days_ahead=7)
print(f"Predicted price: ${predictions['predicted_prices']['ensemble_avg']:.6f}")
```

### Web Interface

Launch the Streamlit dashboard:
```bash
streamlit run streamlit_app.py
```

## Supported Memecoins

- Dogecoin (DOGE)
- Shiba Inu (SHIB)
- Pepe (PEPE)
- Floki (FLOKI)
- Bonk (BONK)
- Baby Doge Coin
- Dogelon Mars (ELON)
- SafeMoon V2

## Model Architecture

### Traditional ML Models
- **Linear Regression**: Baseline model
- **Random Forest**: Ensemble tree-based model
- **XGBoost**: Gradient boosting framework
- **LightGBM**: Fast gradient boosting
- **Support Vector Regression**: Non-linear regression

### Deep Learning
- **LSTM**: Long Short-Term Memory networks for time series
- **Ensemble**: Combines predictions from multiple models

### Features Used

#### Technical Indicators
- Simple Moving Averages (7, 14, 30 days)
- Exponential Moving Averages (7, 14, 30 days)
- RSI (Relative Strength Index)
- MACD (Moving Average Convergence Divergence)
- Bollinger Bands
- Volume indicators
- Price change ratios
- Volatility measures

#### Market Features
- Market cap changes
- Price-to-market-cap ratios
- Volume trends
- Fear & Greed Index

#### Social Sentiment
- Twitter mentions and sentiment
- Reddit post frequency
- Social media sentiment scores

#### Time-based Features
- Day of week patterns
- Monthly seasonality
- Weekend effects
- Cyclical encoding

## Configuration

Edit `config.py` to customize:
- Prediction timeframe
- Technical indicator parameters
- Model hyperparameters
- Data sources

## API Integration

### CoinGecko API
- Historical price data
- Market cap information
- Volume data

### Binance API
- Real-time OHLCV data
- High-frequency updates

### Social Media APIs
- Twitter API for mentions and sentiment
- Reddit API for post analysis
- Telegram channel monitoring

## Model Performance

The system evaluates models using:
- Mean Squared Error (MSE)
- Mean Absolute Error (MAE)
- R-squared (R²)
- Cross-validation scores

## Risk Disclaimer

⚠️ **Important**: This tool is for educational and research purposes only. Cryptocurrency investments are extremely risky and volatile. Past performance does not guarantee future results. Always:

- Do your own research (DYOR)
- Never invest more than you can afford to lose
- Consider the high volatility of memecoins
- Consult with financial advisors
- Be aware of market manipulation risks

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Roadmap

- [ ] Real-time social sentiment integration
- [ ] More sophisticated ensemble methods
- [ ] Portfolio optimization features
- [ ] Alert system for price movements
- [ ] Mobile app interface
- [ ] Advanced backtesting framework
- [ ] Integration with more exchanges
- [ ] Automated trading capabilities (use with extreme caution)

## Support

For questions, issues, or contributions:
- Open an issue on GitHub
- Check the documentation
- Review existing discussions

---

**Remember**: Memecoins are highly speculative investments. This tool should be used as one of many factors in your research, not as the sole basis for investment decisions.