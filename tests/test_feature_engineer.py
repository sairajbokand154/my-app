import pytest
import pandas as pd
import numpy as np
from feature_engineer import FeatureEngineer

@pytest.fixture
def sample_price_data():
    """
    Create a sample DataFrame for testing the FeatureEngineer.
    """
    dates = pd.to_datetime(pd.date_range(start='2023-01-01', periods=40))
    prices = np.linspace(100, 150, 40) + np.random.normal(0, 5, 40)
    volumes = np.random.randint(100000, 500000, 40)
    df = pd.DataFrame({'price': prices, 'volume': volumes}, index=dates)
    return df

def test_add_technical_indicators(sample_price_data):
    """
    Test the add_technical_indicators method of the FeatureEngineer class.
    """
    # Initialize the FeatureEngineer
    feature_engineer = FeatureEngineer()

    # Call the method to be tested
    df_with_indicators = feature_engineer.add_technical_indicators(sample_price_data)

    # Assertions
    assert isinstance(df_with_indicators, pd.DataFrame)
    assert 'sma_7' in df_with_indicators.columns
    assert 'sma_14' in df_with_indicators.columns
    assert 'sma_30' in df_with_indicators.columns
    assert 'ema_7' in df_with_indicators.columns
    assert 'ema_14' in df_with_indicators.columns
    assert 'ema_30' in df_with_indicators.columns
    assert 'rsi_14' in df_with_indicators.columns
    assert 'macd' in df_with_indicators.columns
    assert 'bollinger_upper' in df_with_indicators.columns
    assert 'bollinger_lower' in df_with_indicators.columns

    # Check that the number of rows is the same
    assert len(df_with_indicators) == len(sample_price_data)
