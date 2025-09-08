import requests
import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import time
import json

class PredictionBacktester:
    def __init__(self):
        self.base_url = "https://api.coingecko.com/api/v3"
        self.coins = ['dogecoin', 'shiba-inu', 'pepe', 'floki', 'bonk']
        
    def fetch_historical_data(self, coin_id, days=30):
        """Fetch historical price data for a coin"""
        try:
            url = f"{self.base_url}/coins/{coin_id}/market_chart"
            params = {
                'vs_currency': 'usd',
                'days': days,
                'interval': 'daily'
            }
            
            response = requests.get(url, params=params)
            if response.status_code == 200:
                data = response.json()
                
                # Convert to DataFrame
                prices = data['prices']
                df = pd.DataFrame(prices, columns=['timestamp', 'price'])
                df['date'] = pd.to_datetime(df['timestamp'], unit='ms')
                df = df.set_index('date')
                
                return df
            else:
                print(f"Error fetching data for {coin_id}: {response.status_code}")
                return None
                
        except Exception as e:
            print(f"Exception fetching data for {coin_id}: {e}")
            return None
    
    def calculate_prediction(self, current_price, change_24h, change_7d):
        """
        Our prediction algorithm (same as in the frontend)
        """
        # Generate prediction based on recent trends
        trendFactor = (change_24h * 0.3 + change_7d * 0.7) / 100
        volatilityFactor = abs(change_24h) / 100
        
        # Add some randomness (we'll average multiple predictions)
        predictedChange = trendFactor + (np.random.random() - 0.5) * volatilityFactor
        predictedPrice = current_price * (1 + predictedChange)
        
        return predictedPrice, predictedChange
    
    def backtest_coin(self, coin_id, test_days=14):
        """
        Backtest predictions for a specific coin
        """
        print(f"\n=== Backtesting {coin_id.upper()} ===")
        
        # Fetch historical data (extra days for calculating trends)
        df = self.fetch_historical_data(coin_id, days=test_days + 14)
        if df is None:
            return None
        
        results = []
        
        # Test predictions for the last test_days
        for i in range(len(df) - test_days, len(df) - 1):
            current_date = df.index[i]
            next_date = df.index[i + 1]
            
            current_price = df.iloc[i]['price']
            actual_next_price = df.iloc[i + 1]['price']
            
            # Calculate 24h and 7d changes at current point
            if i >= 1:
                prev_price = df.iloc[i - 1]['price']
                change_24h = ((current_price - prev_price) / prev_price) * 100
            else:
                change_24h = 0
                
            if i >= 7:
                week_ago_price = df.iloc[i - 7]['price']
                change_7d = ((current_price - week_ago_price) / week_ago_price) * 100
            else:
                change_7d = 0
            
            # Make multiple predictions and average them (to reduce randomness)
            predictions = []
            for _ in range(10):
                pred_price, pred_change = self.calculate_prediction(current_price, change_24h, change_7d)
                predictions.append(pred_price)
            
            predicted_price = np.mean(predictions)
            
            # Calculate accuracy metrics
            actual_change = ((actual_next_price - current_price) / current_price) * 100
            predicted_change = ((predicted_price - current_price) / current_price) * 100
            
            price_error = abs(predicted_price - actual_next_price) / actual_next_price * 100
            direction_correct = (predicted_change > 0) == (actual_change > 0)
            
            results.append({
                'date': current_date,
                'current_price': current_price,
                'actual_next_price': actual_next_price,
                'predicted_price': predicted_price,
                'actual_change': actual_change,
                'predicted_change': predicted_change,
                'price_error_pct': price_error,
                'direction_correct': direction_correct
            })
            
            print(f"{current_date.strftime('%Y-%m-%d')}: "
                  f"${current_price:.6f} -> ${actual_next_price:.6f} (actual) vs ${predicted_price:.6f} (pred) | "
                  f"Error: {price_error:.1f}% | Direction: {'✓' if direction_correct else '✗'}")
        
        return results
    
    def analyze_results(self, results, coin_id):
        """Analyze backtest results"""
        if not results:
            return
            
        df_results = pd.DataFrame(results)
        
        avg_price_error = df_results['price_error_pct'].mean()
        median_price_error = df_results['price_error_pct'].median()
        direction_accuracy = df_results['direction_correct'].mean() * 100
        
        print(f"\n📊 ACCURACY ANALYSIS for {coin_id.upper()}:")
        print(f"Average Price Error: {avg_price_error:.2f}%")
        print(f"Median Price Error: {median_price_error:.2f}%")
        print(f"Direction Accuracy: {direction_accuracy:.1f}%")
        print(f"Total Predictions: {len(results)}")
        
        # Categorize accuracy
        if avg_price_error < 5:
            accuracy_rating = "🟢 EXCELLENT"
        elif avg_price_error < 10:
            accuracy_rating = "🟡 GOOD"
        elif avg_price_error < 20:
            accuracy_rating = "🟠 FAIR"
        else:
            accuracy_rating = "🔴 POOR"
            
        print(f"Overall Rating: {accuracy_rating}")
        
        return {
            'coin': coin_id,
            'avg_price_error': avg_price_error,
            'median_price_error': median_price_error,
            'direction_accuracy': direction_accuracy,
            'total_predictions': len(results),
            'rating': accuracy_rating
        }
    
    def run_full_backtest(self):
        """Run backtest for all coins"""
        print("🚀 Starting Cryptocurrency Prediction Accuracy Backtest")
        print("=" * 60)
        
        all_results = {}
        summary_stats = []
        
        for coin_id in self.coins:
            try:
                results = self.backtest_coin(coin_id)
                if results:
                    all_results[coin_id] = results
                    stats = self.analyze_results(results, coin_id)
                    if stats:
                        summary_stats.append(stats)
                
                # Rate limiting
                time.sleep(1)
                
            except Exception as e:
                print(f"Error testing {coin_id}: {e}")
        
        # Overall summary
        if summary_stats:
            print("\n" + "=" * 60)
            print("📈 OVERALL SUMMARY")
            print("=" * 60)
            
            avg_error = np.mean([s['avg_price_error'] for s in summary_stats])
            avg_direction = np.mean([s['direction_accuracy'] for s in summary_stats])
            
            print(f"Average Price Error Across All Coins: {avg_error:.2f}%")
            print(f"Average Direction Accuracy: {avg_direction:.1f}%")
            
            print("\n🏆 COIN RANKINGS (by accuracy):")
            sorted_stats = sorted(summary_stats, key=lambda x: x['avg_price_error'])
            for i, stat in enumerate(sorted_stats, 1):
                print(f"{i}. {stat['coin'].upper()}: {stat['avg_price_error']:.2f}% error, "
                      f"{stat['direction_accuracy']:.1f}% direction accuracy")
        
        return all_results, summary_stats

if __name__ == "__main__":
    backtester = PredictionBacktester()
    results, summary = backtester.run_full_backtest()