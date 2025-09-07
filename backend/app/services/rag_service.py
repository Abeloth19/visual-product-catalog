from fastapi import APIRouter, HTTPException, Depends
import chromadb
from chromadb.config import Settings
import google.generativeai as genai
from typing import List, Dict, Any
import json
import os
from datetime import datetime

from ..models.schemas import SearchQuery, SearchResult, Product
from ..utils.config import settings

router = APIRouter()

# Initialize ChromaDB client
def get_chroma_client():
    """Get ChromaDB client with persistent storage"""
    os.makedirs(settings.CHROMA_PERSIST_DIRECTORY, exist_ok=True)
    client = chromadb.PersistentClient(path=settings.CHROMA_PERSIST_DIRECTORY)
    return client

# Initialize Gemini for embeddings
genai.configure(api_key=settings.GOOGLE_API_KEY)

class RAGService:
    def __init__(self):
        self.client = get_chroma_client()
        self.collection_name = "products"
        self.collection = None
        self._initialize_collection()
    
    def _initialize_collection(self):
        """Initialize or get existing collection"""
        try:
            self.collection = self.client.get_collection(name=self.collection_name)
        except ValueError:
            # Collection doesn't exist, create it
            self.collection = self.client.create_collection(
                name=self.collection_name,
                metadata={"hnsw:space": "cosine"}
            )
            self._populate_collection()
    
    def _populate_collection(self):
        """Populate collection with product data"""
        try:
            with open(settings.PRODUCTS_DATA_PATH, 'r') as f:
                products = json.load(f)
            
            if not products:
                return
            
            # Prepare data for ChromaDB
            documents = []
            metadatas = []
            ids = []
            
            for product in products:
                # Create searchable text combining name, description, and features
                searchable_text = f"{product['name']} {product['description']} {' '.join(product.get('features', []))} {product['brand']} {product['category']}"
                
                documents.append(searchable_text)
                metadatas.append({
                    "id": product["id"],
                    "name": product["name"],
                    "category": product["category"],
                    "brand": product["brand"],
                    "price": product["price"],
                    "rating": product["rating"]
                })
                ids.append(product["id"])
            
            # Add to collection
            self.collection.add(
                documents=documents,
                metadatas=metadatas,
                ids=ids
            )
            
        except Exception as e:
            print(f"Error populating collection: {e}")
    
    def search_products(self, query: str, limit: int = 10, category_filter: str = None) -> List[Dict[str, Any]]:
        """Search products using semantic similarity"""
        try:
            # Build where clause for category filtering
            where_clause = {}
            if category_filter:
                where_clause["category"] = category_filter
            
            # Perform similarity search
            results = self.collection.query(
                query_texts=[query],
                n_results=limit,
                where=where_clause if where_clause else None
            )
            
            # Load full product data
            with open(settings.PRODUCTS_DATA_PATH, 'r') as f:
                all_products = {p["id"]: p for p in json.load(f)}
            
            # Combine results with full product data
            search_results = []
            if results["ids"] and results["ids"][0]:
                for product_id, distance in zip(results["ids"][0], results["distances"][0]):
                    if product_id in all_products:
                        product_data = all_products[product_id].copy()
                        product_data["similarity_score"] = 1 - distance  # Convert distance to similarity
                        search_results.append(product_data)
            
            return search_results
            
        except Exception as e:
            print(f"Error searching products: {e}")
            return []
    
    def get_similar_products(self, product_id: str, limit: int = 5) -> List[Dict[str, Any]]:
        """Find similar products to a given product"""
        try:
            # Load product data
            with open(settings.PRODUCTS_DATA_PATH, 'r') as f:
                products = {p["id"]: p for p in json.load(f)}
            
            if product_id not in products:
                return []
            
            product = products[product_id]
            # Use product name and description as query
            query = f"{product['name']} {product['description']}"
            
            results = self.collection.query(
                query_texts=[query],
                n_results=limit + 1,  # +1 to exclude the original product
                where={"id": {"$ne": product_id}}  # Exclude the original product
            )
            
            similar_products = []
            if results["ids"] and results["ids"][0]:
                for pid, distance in zip(results["ids"][0], results["distances"][0]):
                    if pid in products and pid != product_id:
                        product_data = products[pid].copy()
                        product_data["similarity_score"] = 1 - distance
                        similar_products.append(product_data)
            
            return similar_products[:limit]
            
        except Exception as e:
            print(f"Error finding similar products: {e}")
            return []

# Initialize RAG service
rag_service = RAGService()

@router.post("/", response_model=SearchResult)
async def search_products(search_query: SearchQuery):
    """Search products using RAG/semantic search"""
    if not search_query.query.strip():
        raise HTTPException(status_code=400, detail="Search query cannot be empty")
    
    try:
        results = rag_service.search_products(
            query=search_query.query,
            limit=search_query.limit or 10,
            category_filter=search_query.category_filter
        )
        
        # Convert to Product objects
        products = [Product(**result) for result in results]
        
        return SearchResult(
            products=products,
            total=len(products),
            query=search_query.query
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Search failed: {str(e)}")

@router.get("/similar/{product_id}")
async def get_similar_products(product_id: str, limit: int = 5):
    """Get products similar to the specified product"""
    try:
        similar_products = rag_service.get_similar_products(product_id, limit)
        
        return {
            "product_id": product_id,
            "similar_products": [Product(**product) for product in similar_products],
            "total": len(similar_products)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to find similar products: {str(e)}")

@router.get("/categories")
async def get_categories():
    """Get all available product categories"""
    try:
        with open(settings.PRODUCTS_DATA_PATH, 'r') as f:
            products = json.load(f)
        
        categories = list(set(product.get("category", "").lower() for product in products))
        categories = [cat for cat in categories if cat]  # Remove empty categories
        
        return {"categories": sorted(categories)}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get categories: {str(e)}")

@router.get("/stats")
async def get_search_stats():
    """Get collection statistics"""
    try:
        count = rag_service.collection.count()
        return {
            "total_products": count,
            "collection_name": rag_service.collection_name,
            "embedding_model": "chroma-default",
            "last_updated": datetime.now().isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get stats: {str(e)}")