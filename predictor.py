import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import matplotlib.pyplot as plt
import seaborn as sns
from data_collector import DataCollector
from feature_engineer import FeatureEngineer
from models import MemecoinPredictor
from config import Config

class MemecoinPricePrediction:
    def __init__(self):
        self.config = Config()
        self.data_collector = DataCollector()
        self.feature_engineer = FeatureEngineer()
        self.predictor = MemecoinPredictor()
        self.data = {}
        self.processed_data = {}
    
    def collect_data(self, coin_ids=None):
        """Collect data for specified coins"""
        print("Starting data collection...")
        self.data = self.data_collector.collect_all_data(coin_ids)
        print(f"Data collected for {len(self.data)} coins")
        return self.data
    
    def process_data(self):
        """Process and engineer features for all coins"""
        print("Processing data and engineering features...")
        
        for coin_id, df in self.data.items():
            print(f"Processing {coin_id}...")
            print(f"Initial shape of {coin_id} data: {df.shape}")
            
            # Feature engineering
            processed_df = self.feature_engineer.prepare_features(df)
            print(f"Shape after feature engineering for {coin_id}: {processed_df.shape}")
            
            # Prepare target variables
            processed_df = self.feature_engineer.prepare_target_variable(
                processed_df, 
                prediction_days=self.config.PREDICTION_DAYS
            )
            print(f"Shape after preparing target for {coin_id}: {processed_df.shape}")
            
            self.processed_data[coin_id] = processed_df
        
        print("Data processing completed")
        return self.processed_data
    
    def train_models(self, coin_id=None):
        """Train prediction models"""
        if coin_id:
            # Train for specific coin
            if coin_id not in self.processed_data:
                raise ValueError(f"No processed data for {coin_id}")
            
            print(f"Training models for {coin_id}...")
            df = self.processed_data[coin_id]
            self.predictor.train_all_models(df)
            
        else:
            # Train on combined data from all coins
            print("Training models on combined data...")
            combined_df = pd.concat(self.processed_data.values(), ignore_index=True)
            self.predictor.train_all_models(combined_df)
        
        return self.predictor
    
    def make_predictions(self, coin_id, days_ahead=7):
        """Make price predictions for a specific coin"""
        if coin_id not in self.processed_data:
            raise ValueError(f"No processed data for {coin_id}")
        
        df = self.processed_data[coin_id]
        
        # Get the latest data point for prediction
        latest_data = df.iloc[-1:][self.predictor.feature_columns]
        
        # Make predictions with different models
        predictions = {}
        
        for model_name in self.predictor.models.keys():
            if model_name != 'lstm':  # Skip LSTM for now
                try:
                    pred = self.predictor.predict(latest_data, model_name)
                    predictions[model_name] = pred[0]
                except Exception as e:
                    print(f"Error with {model_name}: {e}")
        
        # Calculate ensemble prediction
        if len(predictions) > 0:
            ensemble_pred = np.mean(list(predictions.values()))
            predictions['ensemble_avg'] = ensemble_pred
        
        # Convert predictions to actual prices
        current_price = df['price'].iloc[-1]
        price_predictions = {}
        
        for model_name, return_pred in predictions.items():
            predicted_price = current_price * (1 + return_pred)
            price_predictions[model_name] = predicted_price
        
        return {
            'current_price': current_price,
            'predicted_returns': predictions,
            'predicted_prices': price_predictions,
            'prediction_date': datetime.now() + timedelta(days=days_ahead)
        }
    
    def analyze_coin(self, coin_id):
        """Comprehensive analysis of a specific coin"""
        if coin_id not in self.processed_data:
            raise ValueError(f"No processed data for {coin_id}")
        
        df = self.processed_data[coin_id]
        
        analysis = {
            'coin_id': coin_id,
            'data_points': len(df),
            'date_range': f"{df.index.min()} to {df.index.max()}",
            'current_price': df['price'].iloc[-1],
            'price_change_30d': df['price_change_30d'].iloc[-1],
            'volatility_30d': df['volatility_30d'].iloc[-1],
            'rsi_current': df['rsi_14'].iloc[-1],
            'volume_trend': df['volume_ratio'].iloc[-1]
        }
        
        # Add social sentiment if available
        if 'sentiment_score' in df.columns:
            analysis['sentiment_current'] = df['sentiment_score'].iloc[-1]
            analysis['twitter_mentions_trend'] = df['twitter_mentions_change'].iloc[-1]
        
        return analysis
    
    def plot_predictions(self, coin_id, days_back=30):
        """Plot historical data and predictions"""
        if coin_id not in self.processed_data:
            raise ValueError(f"No processed data for {coin_id}")
        
        df = self.processed_data[coin_id]
        recent_df = df.tail(days_back)
        
        # Make predictions
        predictions = self.make_predictions(coin_id)
        
        # Create plot
        fig, axes = plt.subplots(2, 2, figsize=(15, 10))
        fig.suptitle(f'{coin_id.upper()} Analysis and Predictions', fontsize=16)
        
        # Price chart
        axes[0, 0].plot(recent_df.index, recent_df['price'], label='Actual Price', linewidth=2)
        axes[0, 0].axhline(y=predictions['current_price'], color='red', linestyle='--', alpha=0.7)
        axes[0, 0].set_title('Price History')
        axes[0, 0].set_ylabel('Price (USD)')
        axes[0, 0].legend()
        axes[0, 0].grid(True, alpha=0.3)
        
        # Volume chart
        axes[0, 1].plot(recent_df.index, recent_df['volume'], color='orange', alpha=0.7)
        axes[0, 1].set_title('Volume')
        axes[0, 1].set_ylabel('Volume')
        axes[0, 1].grid(True, alpha=0.3)
        
        # Technical indicators
        axes[1, 0].plot(recent_df.index, recent_df['rsi_14'], label='RSI', color='purple')
        axes[1, 0].axhline(y=70, color='red', linestyle='--', alpha=0.5, label='Overbought')
        axes[1, 0].axhline(y=30, color='green', linestyle='--', alpha=0.5, label='Oversold')
        axes[1, 0].set_title('RSI Indicator')
        axes[1, 0].set_ylabel('RSI')
        axes[1, 0].legend()
        axes[1, 0].grid(True, alpha=0.3)
        
        # Prediction comparison
        model_names = list(predictions['predicted_prices'].keys())
        predicted_prices = list(predictions['predicted_prices'].values())
        
        axes[1, 1].bar(model_names, predicted_prices, alpha=0.7)
        axes[1, 1].axhline(y=predictions['current_price'], color='red', linestyle='--', 
                          label=f"Current: ${predictions['current_price']:.6f}")
        axes[1, 1].set_title('Price Predictions by Model')
        axes[1, 1].set_ylabel('Predicted Price (USD)')
        axes[1, 1].tick_params(axis='x', rotation=45)
        axes[1, 1].legend()
        axes[1, 1].grid(True, alpha=0.3)
        
        plt.tight_layout()
        plt.show()
        
        return fig
    
    def get_feature_importance(self):
        """Get and display feature importance"""
        importance_df = self.predictor.get_feature_importance('random_forest')
        
        if importance_df is not None:
            print("\nTop 15 Most Important Features:")
            print("-" * 40)
            print(importance_df.head(15).to_string(index=False))
            
            # Plot feature importance
            plt.figure(figsize=(10, 8))
            top_features = importance_df.head(15)
            plt.barh(range(len(top_features)), top_features['importance'])
            plt.yticks(range(len(top_features)), top_features['feature'])
            plt.xlabel('Feature Importance')
            plt.title('Top 15 Feature Importance (Random Forest)')
            plt.gca().invert_yaxis()
            plt.tight_layout()
            plt.show()
        
        return importance_df
    
    def run_full_analysis(self, coin_ids=None):
        """Run complete analysis pipeline"""
        print("Starting full memecoin price prediction analysis...")
        
        # Step 1: Collect data
        self.collect_data(coin_ids)
        
        # Step 2: Process data
        self.process_data()
        
        # Step 3: Train models
        self.train_models()
        
        # Step 4: Analyze each coin
        results = {}
        for coin_id in self.processed_data.keys():
            print(f"\nAnalyzing {coin_id}...")
            
            # Basic analysis
            analysis = self.analyze_coin(coin_id)
            
            # Predictions
            predictions = self.make_predictions(coin_id)
            
            # Combine results
            results[coin_id] = {
                'analysis': analysis,
                'predictions': predictions
            }
            
            print(f"Current price: ${analysis['current_price']:.6f}")
            print(f"Predicted price (ensemble): ${predictions['predicted_prices'].get('ensemble_avg', 'N/A'):.6f}")
        
        # Step 5: Feature importance
        self.get_feature_importance()
        
        return results

# Example usage
if __name__ == "__main__":
    # Initialize predictor
    predictor = MemecoinPricePrediction()
    
    # Run analysis for specific coins
    coins_to_analyze = ['dogecoin', 'shiba-inu', 'pepe']
    results = predictor.run_full_analysis(coins_to_analyze)
    
    # Display results
    for coin_id, result in results.items():
        print(f"\n{'='*50}")
        print(f"ANALYSIS RESULTS FOR {coin_id.upper()}")
        print(f"{'='*50}")
        
        analysis = result['analysis']
        predictions = result['predictions']
        
        print(f"Current Price: ${analysis['current_price']:.6f}")
        print(f"30-day Change: {analysis['price_change_30d']*100:.2f}%")
        print(f"Volatility: {analysis['volatility_30d']*100:.2f}%")
        print(f"RSI: {analysis['rsi_current']:.2f}")
        
        print(f"\nPredicted Prices:")
        for model, price in predictions['predicted_prices'].items():
            change_pct = ((price / analysis['current_price']) - 1) * 100
            print(f"  {model}: ${price:.6f} ({change_pct:+.2f}%)")