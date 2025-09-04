import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    # API Keys (add your own)
    COINGECKO_API_KEY = os.getenv('COINGECKO_API_KEY', '')
    BINANCE_API_KEY = os.getenv('BINANCE_API_KEY', '')
    BINANCE_SECRET = os.getenv('BINANCE_SECRET', '')
    
    # Data settings
    DEFAULT_COINS = [
        'dogecoin', 'shiba-inu', 'pepe', 'floki', 'bonk',
        'baby-doge-coin', 'dogelon-mars', 'safemoon-2'
    ]
    
    # Model settings
    PREDICTION_DAYS = 7  # Predict next 7 days
    LOOKBACK_DAYS = 30   # Use 30 days of historical data
    
    # Feature engineering
    TECHNICAL_INDICATORS = [
        'sma_7', 'sma_14', 'sma_30',
        'ema_7', 'ema_14', 'ema_30',
        'rsi_14', 'macd', 'bollinger_upper', 'bollinger_lower',
        'volume_sma_7', 'price_change_1d', 'price_change_7d'
    ]
    
    # Social sentiment features
    SENTIMENT_SOURCES = ['twitter', 'reddit', 'telegram']
    
    # Model parameters
    TRAIN_TEST_SPLIT = 0.8
    RANDOM_STATE = 42