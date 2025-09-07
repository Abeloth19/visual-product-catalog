#!/usr/bin/env python3
"""
Simple test server to verify basic FastAPI functionality
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import json
import os

app = FastAPI(
    title="Visual Product Catalog API - Test",
    description="Basic API test without heavy dependencies",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def load_products():
    """Load products from JSON file"""
    try:
        products_path = os.path.join("data", "products.json")
        with open(products_path, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        return []

@app.get("/")
async def root():
    return {"message": "Visual Product Catalog API is running", "status": "ok"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "version": "1.0.0"}

@app.get("/api/products")
async def get_products(category: str = None, limit: int = 10):
    """Get products with basic filtering"""
    products = load_products()
    
    if category:
        products = [p for p in products if p.get('category', '').lower() == category.lower()]
    
    return {
        "products": products[:limit],
        "total": len(products),
        "filtered_total": len(products[:limit])
    }

@app.get("/api/products/{product_id}")
async def get_product(product_id: str):
    """Get specific product"""
    products = load_products()
    
    for product in products:
        if product.get('id') == product_id:
            return {"product": product, "found": True}
    
    return {"product": None, "found": False, "error": "Product not found"}

@app.get("/api/categories")
async def get_categories():
    """Get available categories"""
    products = load_products()
    categories = list(set(p.get('category', '') for p in products))
    categories = [cat for cat in categories if cat]
    
    return {"categories": sorted(categories), "count": len(categories)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)