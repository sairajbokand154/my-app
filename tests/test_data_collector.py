import pytest
import pandas as pd
from data_collector import DataCollector

def test_get_coingecko_data(mocker):
    """
    Test the get_coingecko_data method of the DataCollector class.
    """
    # Mock the requests.get call
    mock_response = mocker.Mock()
    mock_response.status_code = 200
    mock_response.json.return_value = {
        'prices': [[1672531200000, 100], [1672617600000, 110]],
        'market_caps': [[1672531200000, 1000000], [1672617600000, 1100000]],
        'total_volumes': [[1672531200000, 50000], [1672617600000, 55000]],
    }
    mocker.patch('requests.get', return_value=mock_response)

    # Initialize the DataCollector
    data_collector = DataCollector()

    # Call the method to be tested
    coin_id = 'test-coin'
    df = data_collector.get_coingecko_data(coin_id, days=2)

    # Assertions
    assert isinstance(df, pd.DataFrame)
    assert not df.empty
    assert 'price' in df.columns
    assert 'volume' in df.columns
    assert 'market_cap' in df.columns
    assert 'coin_id' in df.columns
    assert df['coin_id'].iloc[0] == coin_id
