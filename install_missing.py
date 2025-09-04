import subprocess
import sys

def install_package(package):
    subprocess.check_call([sys.executable, "-m", "pip", "install", package])

# Install missing packages
try:
    import ccxt
    print("ccxt already installed")
except ImportError:
    print("Installing ccxt...")
    install_package("ccxt")

try:
    import tensorflow
    print("tensorflow already installed")
except ImportError:
    print("Installing tensorflow...")
    install_package("tensorflow")

print("All packages installed successfully!")