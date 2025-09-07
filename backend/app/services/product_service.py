from fastapi import APIRouter, HTTPException
from typing import List, Optional
import json
import os
from ..models.schemas import Product
from ..utils.config import settings

router = APIRouter()

def load_products() -> List[dict]:
    """Load products from JSON file"""
    try:
        with open(settings.PRODUCTS_DATA_PATH, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        return []
    except json.JSONDecodeError:
        raise HTTPException(status_code=500, detail="Invalid products data format")

@router.get("/", response_model=List[Product])
async def get_all_products(
    category: Optional[str] = None,
    limit: Optional[int] = None
):
    """Get all products with optional filtering"""
    products = load_products()
    
    if category:
        products = [p for p in products if p.get('category', '').lower() == category.lower()]
    
    if limit:
        products = products[:limit]
    
    return products

@router.get("/{product_id}", response_model=Product)
async def get_product_by_id(product_id: str):
    """Get a specific product by ID"""
    products = load_products()
    
    for product in products:
        if product.get('id') == product_id:
            return Product(**product)
    
    raise HTTPException(status_code=404, detail="Product not found")

@router.get("/category/{category}", response_model=List[Product])
async def get_products_by_category(category: str, limit: Optional[int] = 10):
    """Get products by category"""
    products = load_products()
    filtered = [p for p in products if p.get('category', '').lower() == category.lower()]
    
    if limit:
        filtered = filtered[:limit]
    
    return [Product(**p) for p in filtered]