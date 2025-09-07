from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

class Product(BaseModel):
    id: str
    name: str
    description: str
    price: float
    category: str
    brand: str
    rating: float
    features: List[str]
    image_url: Optional[str] = None
    created_at: Optional[datetime] = None

class SearchQuery(BaseModel):
    query: str
    limit: Optional[int] = 10
    category_filter: Optional[str] = None

class SearchResult(BaseModel):
    products: List[Product]
    total: int
    query: str

class ImageGenerationRequest(BaseModel):
    product_id: str
    custom_prompt: Optional[str] = None
    style: Optional[str] = "photorealistic"
    background: Optional[str] = "studio"
    # Optional fields for custom products
    product_name: Optional[str] = None
    brand_name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    category: Optional[str] = None

class ImageGenerationResponse(BaseModel):
    image_url: str
    prompt_used: str
    product_id: str
    generation_time: float
    created_at: datetime

class GeneratedImage(BaseModel):
    id: str
    product_id: str
    image_url: str
    prompt_used: str
    style: str
    background: str
    created_at: datetime