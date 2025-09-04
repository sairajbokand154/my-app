import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.linear_model import LinearRegression, Ridge, Lasso
from sklearn.svm import SVR
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split, cross_val_score
import xgboost as xgb
import lightgbm as lgb
import joblib

# Optional TensorFlow import
try:
    from tensorflow.keras.models import Sequential
    from tensorflow.keras.layers import LSTM, Dense, Dropout
    from tensorflow.keras.optimizers import Adam
    TENSORFLOW_AVAILABLE = True
except ImportError:
    TENSORFLOW_AVAILABLE = False
    print("TensorFlow not available. LSTM models will be disabled.")

class MemecoinPredictor:
    def __init__(self):
        self.models = {}
        self.feature_columns = None
        self.is_trained = False
    
    def prepare_data(self, df, target_col='target_return', test_size=0.2):
        """Prepare data for training"""
        # Select feature columns (exclude target and identifier columns)
        exclude_cols = ['coin_id', 'symbol', 'target_price', 'target_return', 'target_direction']
        feature_cols = [col for col in df.columns if col not in exclude_cols]
        
        X = df[feature_cols]
        y = df[target_col]
        
        # Store feature columns for later use
        self.feature_columns = feature_cols
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=test_size, random_state=42, shuffle=False
        )
        
        return X_train, X_test, y_train, y_test
    
    def train_traditional_models(self, X_train, y_train):
        """Train traditional ML models"""
        models = {
            'linear_regression': LinearRegression(),
            'ridge': Ridge(alpha=1.0),
            'lasso': Lasso(alpha=0.1),
            'random_forest': RandomForestRegressor(n_estimators=100, random_state=42),
            'gradient_boosting': GradientBoostingRegressor(n_estimators=100, random_state=42),
            'xgboost': xgb.XGBRegressor(n_estimators=100, random_state=42),
            'lightgbm': lgb.LGBMRegressor(n_estimators=100, random_state=42, verbose=-1),
            'svr': SVR(kernel='rbf', C=1.0)
        }
        
        trained_models = {}
        
        for name, model in models.items():
            print(f"Training {name}...")
            try:
                model.fit(X_train, y_train)
                trained_models[name] = model
                
                # Cross-validation score
                cv_scores = cross_val_score(model, X_train, y_train, cv=5, scoring='neg_mean_squared_error')
                print(f"{name} CV MSE: {-cv_scores.mean():.6f} (+/- {cv_scores.std() * 2:.6f})")
                
            except Exception as e:
                print(f"Error training {name}: {e}")
        
        return trained_models
    
    def create_lstm_model(self, input_shape):
        """Create LSTM model for time series prediction"""
        if not TENSORFLOW_AVAILABLE:
            print("TensorFlow not available. Cannot create LSTM model.")
            return None
            
        model = Sequential([
            LSTM(50, return_sequences=True, input_shape=input_shape),
            Dropout(0.2),
            LSTM(50, return_sequences=False),
            Dropout(0.2),
            Dense(25),
            Dense(1)
        ])
        
        model.compile(optimizer=Adam(learning_rate=0.001), loss='mse', metrics=['mae'])
        return model
    
    def prepare_lstm_data(self, X, y, lookback_days=30):
        """Prepare data for LSTM model"""
        X_lstm = []
        y_lstm = []
        
        for i in range(lookback_days, len(X)):
            X_lstm.append(X.iloc[i-lookback_days:i].values)
            y_lstm.append(y.iloc[i])
        
        return np.array(X_lstm), np.array(y_lstm)
    
    def train_lstm_model(self, X_train, y_train, X_test, y_test, lookback_days=30):
        """Train LSTM model"""
        if not TENSORFLOW_AVAILABLE:
            print("TensorFlow not available. Skipping LSTM model training.")
            return None
            
        print("Preparing LSTM data...")
        X_train_lstm, y_train_lstm = self.prepare_lstm_data(X_train, y_train, lookback_days)
        X_test_lstm, y_test_lstm = self.prepare_lstm_data(X_test, y_test, lookback_days)
        
        if len(X_train_lstm) == 0:
            print("Not enough data for LSTM training")
            return None
        
        print("Training LSTM model...")
        model = self.create_lstm_model((lookback_days, X_train.shape[1]))
        
        if model is None:
            return None
        
        history = model.fit(
            X_train_lstm, y_train_lstm,
            batch_size=32,
            epochs=50,
            validation_data=(X_test_lstm, y_test_lstm),
            verbose=0
        )
        
        return model
    
    def train_ensemble_model(self, models, X_train, y_train):
        """Create ensemble model from trained models"""
        # Simple averaging ensemble
        def ensemble_predict(X):
            predictions = []
            for name, model in models.items():
                if name != 'lstm':  # Handle LSTM separately
                    pred = model.predict(X)
                    predictions.append(pred)
            
            return np.mean(predictions, axis=0)
        
        return ensemble_predict
    
    def train_all_models(self, df, target_col='target_return'):
        """Train all models"""
        print("Preparing data...")
        X_train, X_test, y_train, y_test = self.prepare_data(df, target_col)
        
        print(f"Training data shape: {X_train.shape}")
        print(f"Test data shape: {X_test.shape}")
        
        # Train traditional models
        traditional_models = self.train_traditional_models(X_train, y_train)
        
        # Train LSTM model
        lstm_model = self.train_lstm_model(X_train, y_train, X_test, y_test)
        
        # Store all models
        self.models = traditional_models.copy()
        if lstm_model is not None:
            self.models['lstm'] = lstm_model
        
        # Create ensemble
        ensemble_model = self.train_ensemble_model(traditional_models, X_train, y_train)
        self.models['ensemble'] = ensemble_model
        
        self.is_trained = True
        
        # Evaluate models
        self.evaluate_models(X_test, y_test)
        
        return self.models
    
    def evaluate_models(self, X_test, y_test):
        """Evaluate all trained models"""
        print("\nModel Evaluation Results:")
        print("-" * 50)
        
        results = {}
        
        for name, model in self.models.items():
            if name == 'ensemble':
                y_pred = model(X_test)
            elif name == 'lstm':
                # Handle LSTM evaluation separately
                continue
            else:
                y_pred = model.predict(X_test)
            
            mse = mean_squared_error(y_test, y_pred)
            mae = mean_absolute_error(y_test, y_pred)
            r2 = r2_score(y_test, y_pred)
            
            results[name] = {'MSE': mse, 'MAE': mae, 'R2': r2}
            
            print(f"{name:15} - MSE: {mse:.6f}, MAE: {mae:.6f}, R2: {r2:.6f}")
        
        return results
    
    def predict(self, X, model_name='ensemble'):
        """Make predictions using specified model"""
        if not self.is_trained:
            raise ValueError("Models must be trained before making predictions")
        
        if model_name not in self.models:
            raise ValueError(f"Model {model_name} not found")
        
        model = self.models[model_name]
        
        if model_name == 'ensemble':
            return model(X)
        elif model_name == 'lstm':
            # Handle LSTM prediction
            return model.predict(X)
        else:
            return model.predict(X)
    
    def get_feature_importance(self, model_name='random_forest'):
        """Get feature importance from tree-based models"""
        if model_name not in self.models:
            return None
        
        model = self.models[model_name]
        
        if hasattr(model, 'feature_importances_'):
            importance_df = pd.DataFrame({
                'feature': self.feature_columns,
                'importance': model.feature_importances_
            }).sort_values('importance', ascending=False)
            
            return importance_df
        
        return None
    
    def save_models(self, filepath='memecoin_models.pkl'):
        """Save trained models"""
        joblib.dump({
            'models': self.models,
            'feature_columns': self.feature_columns,
            'is_trained': self.is_trained
        }, filepath)
        print(f"Models saved to {filepath}")
    
    def load_models(self, filepath='memecoin_models.pkl'):
        """Load trained models"""
        data = joblib.load(filepath)
        self.models = data['models']
        self.feature_columns = data['feature_columns']
        self.is_trained = data['is_trained']
        print(f"Models loaded from {filepath}")