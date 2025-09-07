#!/usr/bin/env python3
"""
Script to initialize ChromaDB with product embeddings
Run this after setting up your environment variables
"""

import os
import sys
import json
from pathlib import Path

# Add backend to Python path
backend_path = Path(__file__).parent.parent / "backend"
sys.path.insert(0, str(backend_path))

from app.services.rag_service import RAGService
from app.utils.config import settings

def main():
    """Initialize the RAG service and populate ChromaDB"""
    print("🚀 Setting up Visual Product Catalog embeddings...")
    
    # Check if API key is configured
    if not settings.GOOGLE_API_KEY:
        print("❌ Error: GOOGLE_API_KEY not found in environment variables")
        print("Please set your Google AI Studio API key in the .env file")
        return False
    
    # Check if products data exists
    if not os.path.exists(settings.PRODUCTS_DATA_PATH):
        print(f"❌ Error: Products data not found at {settings.PRODUCTS_DATA_PATH}")
        return False
    
    try:
        # Load products to check data
        with open(settings.PRODUCTS_DATA_PATH, 'r') as f:
            products = json.load(f)
        
        print(f"📊 Found {len(products)} products to process")
        
        # Initialize RAG service (this will create embeddings)
        print("🔄 Initializing RAG service and creating embeddings...")
        rag_service = RAGService()
        
        # Test the collection
        count = rag_service.collection.count()
        print(f"✅ Successfully created ChromaDB collection with {count} products")
        
        # Test a search
        print("🔍 Testing search functionality...")
        test_results = rag_service.search_products("running shoes", limit=3)
        
        if test_results:
            print(f"✅ Search test successful - found {len(test_results)} results")
            print("Sample results:")
            for i, product in enumerate(test_results[:2], 1):
                print(f"  {i}. {product['name']} - {product.get('similarity_score', 0):.3f}")
        else:
            print("⚠️  Search test returned no results")
        
        print("\n🎉 Setup completed successfully!")
        print(f"📁 ChromaDB data stored in: {settings.CHROMA_PERSIST_DIRECTORY}")
        print("🚀 You can now start the FastAPI server with:")
        print("   cd backend && uvicorn app.main:app --reload")
        
        return True
        
    except Exception as e:
        print(f"❌ Error during setup: {e}")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)