# Backend Setup Guide

## Problem: Python 3.13 + numpy/chromadb compatibility issues

This is a known issue with Python 3.13 and scientific packages like numpy, chromadb.

## Solution: Step-by-step setup

### 1. Clean start (if needed)
```bash
# Remove existing venv if it has issues
rm -rf myenv venv

# Create fresh virtual environment
python3 -m venv myenv
```

### 2. Activate environment
```bash
source myenv/bin/activate
```

### 3. Update pip
```bash
pip install --upgrade pip
```

### 4. Install working requirements
```bash
# Use the main requirements file 
pip install -r requirements.txt
```

### 5. Test the server
```bash
# Option 1: Run simple server
python run_server.py

# Option 2: Use uvicorn directly
python -m uvicorn app.main_simple:app --reload --host 0.0.0.0 --port 8000
```

## Alternative: Use Python 3.11 or 3.12

If you continue having issues, consider using Python 3.11 or 3.12:

```bash
# Install Python 3.11 with Homebrew
brew install python@3.11

# Create venv with Python 3.11
python3.11 -m venv myenv
source myenv/bin/activate
pip install -r requirements.txt
```

## VS Code Setup

1. Open VS Code in the backend folder
2. Select Python interpreter: `Cmd+Shift+P` → "Python: Select Interpreter"
3. Choose: `./myenv/bin/python`
4. Install Python extension if not already installed

## Environment Variables

Create `.env` file:
```bash
cp .env.example .env
# Add your Google AI API key to .env
```

## Test Endpoints

Once server is running:
- http://localhost:8000/ - API status
- http://localhost:8000/docs - Interactive API docs
- http://localhost:8000/api/products - Product listing

## Troubleshooting

If you still get numpy errors:
1. The main `requirements.txt` now excludes chromadb/langchain initially
2. We'll add RAG functionality later with compatible alternatives
3. The server will work with basic search functionality

## Next Steps

1. Get basic server running ✅
2. Test API endpoints ✅  
3. Add advanced features (RAG/AI) later when deps are resolved ⏳