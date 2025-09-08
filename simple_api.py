from fastapi import FastAPI
import random
import time

app = FastAPI()

# Mock data for demonstration
MOCK_PRICES = {
    'dogecoin': 0.08234,
    'shiba-inu': 0.000008456,
    'pepe': 0.00000123,
    'floki': 0.000045,
    'bonk': 0.0000012
}

@app.get("/")
def read_root():
    return {"message": "Memecoin Price Predictor API - Simple Version"}

@app.get("/predict")
def predict(coin_id: str):
    """
    Predict the price of a memecoin using mock data.
    """
    if coin_id not in MOCK_PRICES:
        return {"error": f"Coin '{coin_id}' not found."}
    
    # Generate mock prediction data
    current_price = MOCK_PRICES[coin_id]
    
    # Add some randomness to simulate real predictions
    random.seed(int(time.time()) + hash(coin_id))
    price_change = random.uniform(-0.15, 0.25)  # -15% to +25% change
    predicted_price = current_price * (1 + price_change)
    
    return {
        "coin_id": coin_id,
        "current_price": current_price,
        "predicted_prices": {
            "ensemble_avg": predicted_price
        },
        "predicted_returns": {
            "ensemble_avg": price_change
        },
        "timestamp": time.time()
    }