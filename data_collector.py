import requests
import pandas as pd
import numpy as np
import ccxt
from datetime import datetime, timedelta
import time
from config import Config

class DataCollector:
    def __init__(self):
        self.config = Config()
        self.exchange = ccxt.binance({
            'apiKey': self.config.BINANCE_API_KEY,
            'secret': self.config.BINANCE_SECRET,
            'sandbox': False,
        })
    
    def get_coingecko_data(self, coin_id, days=365):
        """Fetch historical price data from CoinGecko"""
        url = f"https://api.coingecko.com/api/v3/coins/{coin_id}/market_chart"
        params = {
            'vs_currency': 'usd',
            'days': days,
            'interval': 'daily'
        }
        
        if self.config.COINGECKO_API_KEY:
            params['x_cg_demo_api_key'] = self.config.COINGECKO_API_KEY
        
        try:
            response = requests.get(url, params=params)
            response.raise_for_status()
            data = response.json()
            
            # Convert to DataFrame
            prices = pd.DataFrame(data['prices'], columns=['timestamp', 'price'])
            volumes = pd.DataFrame(data['total_volumes'], columns=['timestamp', 'volume'])
            market_caps = pd.DataFrame(data['market_caps'], columns=['timestamp', 'market_cap'])
            
            # Merge data
            df = prices.merge(volumes, on='timestamp').merge(market_caps, on='timestamp')
            df['timestamp'] = pd.to_datetime(df['timestamp'], unit='ms')
            df.set_index('timestamp', inplace=True)
            df['coin_id'] = coin_id
            
            return df
            
        except Exception as e:
            print(f"Error fetching data for {coin_id}: {e}")
            return None
    
    def get_binance_data(self, symbol, timeframe='1d', limit=365):
        """Fetch data from Binance exchange"""
        try:
            ohlcv = self.exchange.fetch_ohlcv(symbol, timeframe, limit=limit)
            df = pd.DataFrame(ohlcv, columns=['timestamp', 'open', 'high', 'low', 'close', 'volume'])
            df['timestamp'] = pd.to_datetime(df['timestamp'], unit='ms')
            df.set_index('timestamp', inplace=True)
            df['symbol'] = symbol
            return df
        except Exception as e:
            print(f"Error fetching Binance data for {symbol}: {e}")
            return None
    
    def get_social_sentiment_mock(self, coin_id):
        """Mock social sentiment data (replace with real API calls)"""
        # This is a placeholder - integrate with Twitter API, Reddit API, etc.
        dates = pd.date_range(end=datetime.now(), periods=30, freq='D')
        sentiment_data = {
            'timestamp': dates,
            'twitter_mentions': np.random.randint(100, 10000, 30),
            'reddit_posts': np.random.randint(10, 500, 30),
            'sentiment_score': np.random.uniform(-1, 1, 30),  # -1 to 1 scale
            'fear_greed_index': np.random.randint(0, 100, 30)
        }
        
        df = pd.DataFrame(sentiment_data)
        df.set_index('timestamp', inplace=True)
        return df
    
    def collect_all_data(self, coin_ids=None):
        """Collect comprehensive data for multiple coins"""
        if coin_ids is None:
            coin_ids = self.config.DEFAULT_COINS
        
        all_data = {}
        
        for coin_id in coin_ids:
            print(f"Collecting data for {coin_id}...")
            
            # Price data
            price_data = self.get_coingecko_data(coin_id)
            if price_data is not None:
                # Social sentiment data
                sentiment_data = self.get_social_sentiment_mock(coin_id)
                
                # Combine data
                combined_data = price_data.join(sentiment_data, how='left')
                combined_data.fillna(method='ffill', inplace=True)
                
                all_data[coin_id] = combined_data
            
            # Rate limiting
            time.sleep(1)
        
        return all_data