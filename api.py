from fastapi import FastAPI
from predictor import MemecoinPricePrediction

app = FastAPI()

# Initialize the predictor and train the models
# This will be done once when the API starts
predictor = MemecoinPricePrediction()
coins_to_analyze = ['dogecoin', 'shiba-inu', 'pepe']
predictor.run_full_analysis(coins_to_analyze)

@app.get("/")
def read_root():
    return {"message": "Memecoin Price Predictor API"}

@app.get("/predict")
def predict(coin_id: str):
    """
    Predict the price of a memecoin.
    """
    if coin_id not in predictor.processed_data:
        return {"error": f"Coin '{coin_id}' not found or not processed."}
    
    prediction = predictor.make_predictions(coin_id)
    return prediction
