#!/usr/bin/env python3
"""
Example usage of the Memecoin Price Predictor

This script demonstrates how to use the prediction system
for analyzing and predicting memecoin prices.
"""

from predictor import MemecoinPricePrediction
import pandas as pd
import matplotlib.pyplot as plt

def basic_prediction_example():
    """Basic example of making price predictions"""
    print("🚀 Basic Memecoin Price Prediction Example")
    print("=" * 50)
    
    # Initialize the predictor
    predictor = MemecoinPricePrediction()
    
    # Analyze specific coins
    coins = ['dogecoin', 'shiba-inu']
    
    try:
        # Run the full analysis pipeline
        results = predictor.run_full_analysis(coins)
        
        # Display results for each coin
        for coin_id, result in results.items():
            print(f"\n📊 {coin_id.upper()} Analysis:")
            print("-" * 30)
            
            analysis = result['analysis']
            predictions = result['predictions']
            
            # Current metrics
            print(f"Current Price: ${analysis['current_price']:.6f}")
            print(f"30-day Change: {analysis['price_change_30d']*100:.2f}%")
            print(f"Volatility (30d): {analysis['volatility_30d']*100:.2f}%")
            print(f"RSI: {analysis['rsi_current']:.1f}")
            
            # Predictions
            print(f"\n🔮 Price Predictions:")
            for model_name, predicted_price in predictions['predicted_prices'].items():
                change_pct = ((predicted_price / analysis['current_price']) - 1) * 100
                print(f"  {model_name:15}: ${predicted_price:.6f} ({change_pct:+.2f}%)")
        
        return results
        
    except Exception as e:
        print(f"❌ Error in basic prediction: {e}")
        return None

def advanced_analysis_example():
    """Advanced analysis with custom parameters"""
    print("\n🔬 Advanced Analysis Example")
    print("=" * 50)
    
    predictor = MemecoinPricePrediction()
    
    # Collect data for multiple coins
    coins = ['dogecoin', 'shiba-inu', 'pepe', 'floki']
    
    try:
        # Step-by-step analysis
        print("📥 Collecting data...")
        data = predictor.collect_data(coins)
        
        print("⚙️ Processing features...")
        processed_data = predictor.process_data()
        
        print("🤖 Training models...")
        models = predictor.train_models()
        
        # Analyze each coin individually
        for coin_id in coins:
            print(f"\n🎯 Detailed Analysis for {coin_id.upper()}:")
            
            # Get comprehensive analysis
            analysis = predictor.analyze_coin(coin_id)
            predictions = predictor.make_predictions(coin_id, days_ahead=14)  # 14-day prediction
            
            # Display detailed metrics
            print(f"  Data Points: {analysis['data_points']}")
            print(f"  Date Range: {analysis['date_range']}")
            print(f"  Current Price: ${analysis['current_price']:.6f}")
            print(f"  Volume Trend: {analysis['volume_trend']:.2f}")
            
            # Risk assessment
            volatility = analysis['volatility_30d']
            rsi = analysis['rsi_current']
            
            risk_level = "HIGH" if volatility > 0.1 else "MEDIUM" if volatility > 0.05 else "LOW"
            market_condition = "Overbought" if rsi > 70 else "Oversold" if rsi < 30 else "Neutral"
            
            print(f"  Risk Level: {risk_level}")
            print(f"  Market Condition: {market_condition}")
            
            # Best prediction
            ensemble_price = predictions['predicted_prices'].get('ensemble_avg', 0)
            if ensemble_price > 0:
                change_pct = ((ensemble_price / analysis['current_price']) - 1) * 100
                print(f"  14-day Prediction: ${ensemble_price:.6f} ({change_pct:+.2f}%)")
        
        # Feature importance analysis
        print("\n📈 Feature Importance Analysis:")
        importance_df = predictor.get_feature_importance()
        if importance_df is not None:
            print("Top 10 Most Important Features:")
            for i, row in importance_df.head(10).iterrows():
                print(f"  {i+1:2d}. {row['feature']:25} ({row['importance']:.4f})")
        
        return predictor
        
    except Exception as e:
        print(f"❌ Error in advanced analysis: {e}")
        return None

def comparison_analysis():
    """Compare multiple memecoins side by side"""
    print("\n⚖️ Memecoin Comparison Analysis")
    print("=" * 50)
    
    predictor = MemecoinPricePrediction()
    
    # Compare popular memecoins
    coins = ['dogecoin', 'shiba-inu', 'pepe', 'bonk']
    
    try:
        results = predictor.run_full_analysis(coins)
        
        # Create comparison table
        comparison_data = []
        
        for coin_id, result in results.items():
            analysis = result['analysis']
            predictions = result['predictions']
            
            ensemble_price = predictions['predicted_prices'].get('ensemble_avg', 0)
            predicted_change = ((ensemble_price / analysis['current_price']) - 1) * 100 if ensemble_price > 0 else 0
            
            comparison_data.append({
                'Coin': coin_id.upper(),
                'Current Price': f"${analysis['current_price']:.6f}",
                '30d Change %': f"{analysis['price_change_30d']*100:.2f}%",
                'Volatility %': f"{analysis['volatility_30d']*100:.2f}%",
                'RSI': f"{analysis['rsi_current']:.1f}",
                'Predicted Change %': f"{predicted_change:+.2f}%"
            })
        
        # Display comparison table
        df = pd.DataFrame(comparison_data)
        print("\n📊 Memecoin Comparison Table:")
        print(df.to_string(index=False))
        
        # Investment recommendations
        print("\n💡 Quick Investment Insights:")
        for coin_data in comparison_data:
            coin = coin_data['Coin']
            rsi = float(coin_data['RSI'])
            predicted_change = float(coin_data['Predicted Change %'].replace('%', '').replace('+', ''))
            
            if predicted_change > 10:
                recommendation = "🚀 BULLISH"
            elif predicted_change > 0:
                recommendation = "📈 POSITIVE"
            elif predicted_change > -10:
                recommendation = "📉 NEGATIVE"
            else:
                recommendation = "🔻 BEARISH"
            
            print(f"  {coin:10}: {recommendation} (Predicted: {predicted_change:+.1f}%)")
        
        return df
        
    except Exception as e:
        print(f"❌ Error in comparison analysis: {e}")
        return None

def risk_analysis_example():
    """Perform risk analysis on memecoin investments"""
    print("\n⚠️ Risk Analysis Example")
    print("=" * 50)
    
    predictor = MemecoinPricePrediction()
    
    try:
        # Analyze high-risk memecoins
        high_risk_coins = ['pepe', 'floki', 'bonk']
        results = predictor.run_full_analysis(high_risk_coins)
        
        print("🎲 Risk Assessment for High-Volatility Memecoins:")
        
        for coin_id, result in results.items():
            analysis = result['analysis']
            
            # Calculate risk metrics
            volatility = analysis['volatility_30d']
            price_change_30d = analysis['price_change_30d']
            rsi = analysis['rsi_current']
            
            # Risk scoring (0-100, higher = riskier)
            volatility_score = min(volatility * 1000, 50)  # Cap at 50
            momentum_score = abs(price_change_30d) * 100
            rsi_score = abs(rsi - 50) / 2  # Distance from neutral
            
            total_risk_score = volatility_score + momentum_score + rsi_score
            
            # Risk categories
            if total_risk_score > 80:
                risk_category = "🔴 EXTREME RISK"
            elif total_risk_score > 60:
                risk_category = "🟠 HIGH RISK"
            elif total_risk_score > 40:
                risk_category = "🟡 MEDIUM RISK"
            else:
                risk_category = "🟢 LOW RISK"
            
            print(f"\n{coin_id.upper()}:")
            print(f"  Risk Score: {total_risk_score:.1f}/100")
            print(f"  Category: {risk_category}")
            print(f"  30d Volatility: {volatility*100:.2f}%")
            print(f"  Price Momentum: {price_change_30d*100:+.2f}%")
            print(f"  RSI: {rsi:.1f}")
            
            # Risk recommendations
            if total_risk_score > 70:
                print(f"  ⚠️ Recommendation: AVOID or use only 1-2% of portfolio")
            elif total_risk_score > 50:
                print(f"  ⚠️ Recommendation: Small position only (2-5% of portfolio)")
            else:
                print(f"  ✅ Recommendation: Moderate position acceptable (5-10% of portfolio)")
        
        print(f"\n📋 General Memecoin Investment Guidelines:")
        print(f"  • Never invest more than 10% of portfolio in memecoins")
        print(f"  • Set stop-losses at 20-30% below entry")
        print(f"  • Take profits on 50-100% gains")
        print(f"  • Monitor social sentiment closely")
        print(f"  • Be prepared for extreme volatility")
        
    except Exception as e:
        print(f"❌ Error in risk analysis: {e}")

if __name__ == "__main__":
    print("🎯 Memecoin Price Predictor - Example Usage")
    print("=" * 60)
    
    # Run different examples
    try:
        # Basic prediction
        basic_results = basic_prediction_example()
        
        # Advanced analysis
        advanced_predictor = advanced_analysis_example()
        
        # Comparison analysis
        comparison_df = comparison_analysis()
        
        # Risk analysis
        risk_analysis_example()
        
        print(f"\n✅ All examples completed successfully!")
        print(f"📚 Check the README.md for more detailed usage instructions.")
        
    except KeyboardInterrupt:
        print(f"\n⏹️ Analysis interrupted by user")
    except Exception as e:
        print(f"\n❌ Unexpected error: {e}")
        print(f"💡 Try running individual examples or check your internet connection")