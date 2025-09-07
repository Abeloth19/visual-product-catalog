#!/usr/bin/env python3
"""
Script to seed the application with additional product data
"""

import os
import sys
import json
from pathlib import Path
from datetime import datetime

# Add backend to Python path
backend_path = Path(__file__).parent.parent / "backend"
sys.path.insert(0, str(backend_path))

from app.utils.config import settings

def create_additional_products():
    """Create additional sample products for testing"""
    additional_products = [
        {
            "id": "macbook-pro-m3",
            "name": "MacBook Pro M3 14-inch",
            "description": "Supercharged for pros. The most advanced chips ever built for a personal computer — M3, M3 Pro, and M3 Max — make MacBook Pro the most capable laptops ever built.",
            "price": 1599.00,
            "category": "electronics",
            "brand": "Apple",
            "rating": 4.8,
            "features": ["M3 chip", "14-inch Liquid Retina XDR display", "Up to 22 hours battery", "Thunderbolt 4", "Magic Keyboard"]
        },
        {
            "id": "airpods-pro-3",
            "name": "AirPods Pro (3rd generation)",
            "description": "Up to 2x more Active Noise Cancellation. Transparency mode. Adaptive Audio. And 6 hours of listening time with ANC on.",
            "price": 249.00,
            "category": "electronics", 
            "brand": "Apple",
            "rating": 4.7,
            "features": ["Active Noise Cancellation", "Transparency mode", "Adaptive Audio", "USB-C", "6hr battery"]
        },
        {
            "id": "tesla-model-s",
            "name": "Tesla Model S",
            "description": "The longest range, quickest acceleration and highest top speed of any Tesla. Advanced autopilot and full self-driving capability available.",
            "price": 89990.00,
            "category": "automotive",
            "brand": "Tesla", 
            "rating": 4.6,
            "features": ["405 mile range", "1.99s 0-60mph", "Autopilot", "17-inch touchscreen", "Premium interior"]
        },
        {
            "id": "rolex-submariner",
            "name": "Rolex Submariner Date",
            "description": "The archetypal divers' watch. Waterproof to 300 metres, the Submariner Date features a unidirectional rotatable bezel and Oystersteel case.",
            "price": 9550.00,
            "category": "accessories",
            "brand": "Rolex",
            "rating": 4.9,
            "features": ["300m waterproof", "Automatic movement", "Oystersteel", "Cerachrom bezel", "Swiss made"]
        },
        {
            "id": "herman-miller-aeron",
            "name": "Herman Miller Aeron Chair",
            "description": "The iconic Aeron chair redefined seating with its breathable design. Features PostureFit SL support and 8Z Pellicle suspension for all-day comfort.",
            "price": 1395.00,
            "category": "furniture",
            "brand": "Herman Miller",
            "rating": 4.5,
            "features": ["8Z Pellicle suspension", "PostureFit SL", "12-year warranty", "Fully adjustable", "Sustainable materials"]
        },
        {
            "id": "vitamix-a3500",
            "name": "Vitamix A3500 Ascent Blender",
            "description": "Professional-grade blending with smart technology. Self-detect containers, wireless connectivity, and a 10-year warranty for ultimate performance.",
            "price": 549.00,
            "category": "home",
            "brand": "Vitamix",
            "rating": 4.7,
            "features": ["Self-detect containers", "Wireless connectivity", "Variable speed", "10-year warranty", "BPA-free"]
        }
    ]
    
    return additional_products

def backup_existing_data(data_path: str) -> bool:
    """Create a backup of existing data"""
    if os.path.exists(data_path):
        backup_path = f"{data_path}.backup.{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        try:
            import shutil
            shutil.copy2(data_path, backup_path)
            print(f"📦 Created backup at: {backup_path}")
            return True
        except Exception as e:
            print(f"❌ Failed to create backup: {e}")
            return False
    return True

def main():
    """Add additional products to the catalog"""
    print("🌱 Seeding additional product data...")
    
    data_path = settings.PRODUCTS_DATA_PATH
    
    # Create backup
    if not backup_existing_data(data_path):
        print("❌ Failed to create backup. Aborting.")
        return False
    
    try:
        # Load existing products
        existing_products = []
        if os.path.exists(data_path):
            with open(data_path, 'r') as f:
                existing_products = json.load(f)
        
        print(f"📊 Found {len(existing_products)} existing products")
        
        # Get additional products
        new_products = create_additional_products()
        print(f"➕ Adding {len(new_products)} new products")
        
        # Check for duplicates
        existing_ids = {p["id"] for p in existing_products}
        unique_new_products = [p for p in new_products if p["id"] not in existing_ids]
        
        if len(unique_new_products) < len(new_products):
            duplicates = len(new_products) - len(unique_new_products)
            print(f"⚠️  Skipped {duplicates} duplicate products")
        
        # Combine products
        all_products = existing_products + unique_new_products
        
        # Save updated data
        os.makedirs(os.path.dirname(data_path), exist_ok=True)
        with open(data_path, 'w') as f:
            json.dump(all_products, f, indent=2)
        
        print(f"✅ Successfully saved {len(all_products)} products")
        print(f"📁 Data saved to: {data_path}")
        
        # Show new products
        if unique_new_products:
            print("\n🆕 New products added:")
            for product in unique_new_products:
                print(f"  • {product['name']} (${product['price']:,.2f})")
        
        print("\n🔄 Remember to regenerate embeddings by running:")
        print("   python scripts/setup_embeddings.py")
        
        return True
        
    except Exception as e:
        print(f"❌ Error seeding data: {e}")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)