import pandas as pd
import numpy as np
import ta
from sklearn.preprocessing import StandardScaler, MinMaxScaler

class FeatureEngineer:
    def __init__(self):
        self.scaler = StandardScaler()
        self.price_scaler = MinMaxScaler()
    
    def add_technical_indicators(self, df):
        """Add technical analysis indicators"""
        df = df.copy()
        
        # Simple Moving Averages
        df['sma_7'] = ta.trend.sma_indicator(df['price'], window=7)
        df['sma_14'] = ta.trend.sma_indicator(df['price'], window=14)
        df['sma_30'] = ta.trend.sma_indicator(df['price'], window=30)
        
        # Exponential Moving Averages
        df['ema_7'] = ta.trend.ema_indicator(df['price'], window=7)
        df['ema_14'] = ta.trend.ema_indicator(df['price'], window=14)
        df['ema_30'] = ta.trend.ema_indicator(df['price'], window=30)
        
        # RSI
        df['rsi_14'] = ta.momentum.rsi(df['price'], window=14)
        
        # MACD
        macd = ta.trend.MACD(df['price'])
        df['macd'] = macd.macd()
        df['macd_signal'] = macd.macd_signal()
        df['macd_histogram'] = macd.macd_diff()
        
        # Bollinger Bands
        bollinger = ta.volatility.BollingerBands(df['price'])
        df['bollinger_upper'] = bollinger.bollinger_hband()
        df['bollinger_lower'] = bollinger.bollinger_lband()
        df['bollinger_width'] = df['bollinger_upper'] - df['bollinger_lower']
        
        # Volume indicators
        df['volume_sma_7'] = ta.trend.sma_indicator(df['volume'], window=7)
        df['volume_ratio'] = df['volume'] / df['volume_sma_7']
        
        # Price change features
        df['price_change_1d'] = df['price'].pct_change(1)
        df['price_change_7d'] = df['price'].pct_change(7)
        df['price_change_30d'] = df['price'].pct_change(30)
        
        # Volatility
        df['volatility_7d'] = df['price_change_1d'].rolling(window=7).std()
        df['volatility_30d'] = df['price_change_1d'].rolling(window=30).std()
        
        return df
    
    def add_market_features(self, df):
        """Add market-specific features for memecoins"""
        df = df.copy()
        
        # Market cap features
        if 'market_cap' in df.columns:
            df['market_cap_change_1d'] = df['market_cap'].pct_change(1)
            df['market_cap_change_7d'] = df['market_cap'].pct_change(7)
            df['price_to_mc_ratio'] = df['price'] / df['market_cap']
        
        # Social sentiment features
        if 'sentiment_score' in df.columns:
            df['sentiment_ma_7'] = df['sentiment_score'].rolling(window=7).mean()
            df['sentiment_volatility'] = df['sentiment_score'].rolling(window=7).std()
        
        if 'twitter_mentions' in df.columns:
            df['twitter_mentions_change'] = df['twitter_mentions'].pct_change(1)
            df['twitter_mentions_ma_7'] = df['twitter_mentions'].rolling(window=7).mean()
        
        # Fear & Greed Index features
        if 'fear_greed_index' in df.columns:
            df['fear_greed_ma_7'] = df['fear_greed_index'].rolling(window=7).mean()
            df['fear_greed_extreme'] = (df['fear_greed_index'] < 20) | (df['fear_greed_index'] > 80)
        
        return df
    
    def add_time_features(self, df):
        """Add time-based features"""
        df = df.copy()
        
        # Day of week (memecoins often have weekend patterns)
        df['day_of_week'] = df.index.dayofweek
        df['is_weekend'] = df['day_of_week'].isin([5, 6]).astype(int)
        
        # Month features
        df['month'] = df.index.month
        df['quarter'] = df.index.quarter
        
        # Cyclical encoding for time features
        df['day_sin'] = np.sin(2 * np.pi * df['day_of_week'] / 7)
        df['day_cos'] = np.cos(2 * np.pi * df['day_of_week'] / 7)
        df['month_sin'] = np.sin(2 * np.pi * df['month'] / 12)
        df['month_cos'] = np.cos(2 * np.pi * df['month'] / 12)
        
        return df
    
    def create_lag_features(self, df, target_col='price', lags=[1, 2, 3, 7, 14]):
        """Create lagged features"""
        df = df.copy()
        
        for lag in lags:
            df[f'{target_col}_lag_{lag}'] = df[target_col].shift(lag)
        
        return df
    
    def create_rolling_features(self, df, target_col='price', windows=[3, 7, 14, 30]):
        """Create rolling window features"""
        df = df.copy()
        
        for window in windows:
            df[f'{target_col}_mean_{window}d'] = df[target_col].rolling(window=window).mean()
            df[f'{target_col}_std_{window}d'] = df[target_col].rolling(window=window).std()
            df[f'{target_col}_min_{window}d'] = df[target_col].rolling(window=window).min()
            df[f'{target_col}_max_{window}d'] = df[target_col].rolling(window=window).max()
        
        return df
    
    def prepare_features(self, df):
        """Complete feature engineering pipeline"""
        # Add all feature types
        df = self.add_technical_indicators(df)
        df = self.add_market_features(df)
        df = self.add_time_features(df)
        df = self.create_lag_features(df)
        df = self.create_rolling_features(df)
        
        # Remove rows with NaN values
        df = df.dropna()
        
        return df
    
    def prepare_target_variable(self, df, target_col='price', prediction_days=7):
        """Prepare target variable for prediction"""
        df = df.copy()
        
        # Future price (what we want to predict)
        df['target_price'] = df[target_col].shift(-prediction_days)
        
        # Future return (alternative target)
        df['target_return'] = (df['target_price'] / df[target_col]) - 1
        
        # Classification targets (up/down prediction)
        df['target_direction'] = (df['target_return'] > 0).astype(int)
        
        # Remove rows where we don't have future data
        df = df.dropna()
        
        return df