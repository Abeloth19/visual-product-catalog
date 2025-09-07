from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
import json
from typing import List, Optional
from datetime import datetime

from .models.schemas import Product, SearchQuery, SearchResult
from .services.product_service import router as product_router
from .utils.config import settings

app = FastAPI(
    title="Visual Product Catalog API",
    description="AI-powered product catalog with search and image generation",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files for generated images
os.makedirs("generated_images", exist_ok=True)
app.mount("/images", StaticFiles(directory="generated_images"), name="images")

# Include product router
app.include_router(product_router, prefix="/api/products", tags=["products"])

# Simple search endpoint (without RAG initially)
@app.post("/api/search", response_model=SearchResult)
async def search_products(search_query: SearchQuery):
    """Basic text search without RAG (fallback)"""
    try:
        # Load products
        with open(settings.PRODUCTS_DATA_PATH, 'r') as f:
            products = json.load(f)
        
        # Simple text search
        query_lower = search_query.query.lower()
        filtered_products = []
        
        for product in products:
            # Search in name, description, features, brand, category
            searchable_text = f"{product.get('name', '')} {product.get('description', '')} {product.get('brand', '')} {product.get('category', '')} {' '.join(product.get('features', []))}"
            
            if query_lower in searchable_text.lower():
                filtered_products.append(product)
        
        # Apply category filter if specified
        if search_query.category_filter:
            filtered_products = [p for p in filtered_products if p.get('category', '').lower() == search_query.category_filter.lower()]
        
        # Limit results
        limit = search_query.limit or 10
        filtered_products = filtered_products[:limit]
        
        return SearchResult(
            products=[Product(**p) for p in filtered_products],
            total=len(filtered_products),
            query=search_query.query
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Search failed: {str(e)}")

# Basic image generation placeholder
@app.post("/api/generate/image")
async def generate_image_placeholder(product_id: str, custom_prompt: str = None):
    """Placeholder for image generation"""
    try:
        # Load product
        with open(settings.PRODUCTS_DATA_PATH, 'r') as f:
            products = json.load(f)
        
        product = next((p for p in products if p["id"] == product_id), None)
        if not product:
            raise HTTPException(status_code=404, detail="Product not found")
        
        # Create placeholder response
        prompt = f"Product image of {product['name']} by {product['brand']}"
        if custom_prompt:
            prompt += f" - {custom_prompt}"
        
        return {
            "image_url": f"/images/placeholder-{product_id}.jpg",
            "prompt_used": prompt,
            "product_id": product_id,
            "generation_time": 2.5,
            "created_at": datetime.now().isoformat(),
            "status": "placeholder - Gemini API integration pending"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")

@app.get("/")
async def root():
    return {
        "message": "Visual Product Catalog API is running",
        "status": "healthy",
        "features": ["products", "basic_search", "placeholder_generation"],
        "version": "1.0.0"
    }

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "api_version": "1.0.0"
    }