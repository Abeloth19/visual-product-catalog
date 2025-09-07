from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from .services.product_service import router as product_router
# from .services.rag_service import router as rag_router
from .services.gemini_service import router as gemini_router

app = FastAPI(
    title="Visual Product Catalog API",
    description="AI-powered product catalog with RAG search and image generation",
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

# Include routers
app.include_router(product_router, prefix="/api/products", tags=["products"])
# app.include_router(rag_router, prefix="/api/search", tags=["search"])
app.include_router(gemini_router, prefix="/api/generate", tags=["generate"])

@app.get("/")
async def root():
    return {"message": "Visual Product Catalog API is running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}