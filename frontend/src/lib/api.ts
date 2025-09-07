const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  brand: string;
  rating: number;
  features: string[];
  image_url?: string;
  similarity_score?: number;
}

export interface SearchRequest {
  query: string;
  limit?: number;
  category_filter?: string;
}

export interface SearchResponse {
  products: Product[];
  total: number;
  query: string;
}

export interface ImageGenerationRequest {
  product_id: string;
  custom_prompt?: string;
  style?: string;
  background?: string;
  product_name?: string;
  brand_name?: string;
  description?: string;
  price?: number;
  category?: string;
}

export interface ImageGenerationResponse {
  image_url: string;
  prompt_used: string;
  product_id: string;
  generation_time: number;
  created_at: string;
  status?: string;
}

export interface GeneratedImage {
  id: string;
  product_id: string;
  image_url: string;
  prompt_used: string;
  style: string;
  background: string;
  created_at: string;
}

export const api = {
  async getProducts(category?: string, limit = 20): Promise<Product[]> {
    try {
      const params = new URLSearchParams();
      if (category) params.append('category', category);
      if (limit) params.append('limit', limit.toString());
      
      const response = await fetch(`${API_BASE_URL}/api/products?${params}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return Array.isArray(data) ? data : data.products || [];
    } catch (error) {
      console.error('API Error in getProducts:', error);
      throw error;
    }
  },

  async getProduct(id: string): Promise<Product> {
    const response = await fetch(`${API_BASE_URL}/api/products/${id}`);
    const data = await response.json();
    return data.product;
  },

  async searchProducts(request: SearchRequest): Promise<SearchResponse> {
    const response = await fetch(`${API_BASE_URL}/api/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request)
    });
    return response.json();
  },

  async getCategories(): Promise<string[]> {
    const response = await fetch(`${API_BASE_URL}/api/categories`);
    const data = await response.json();
    return data.categories;
  },

  async generateImage(request: ImageGenerationRequest): Promise<ImageGenerationResponse> {
    const params = new URLSearchParams();
    params.append('product_id', request.product_id);
    if (request.custom_prompt) params.append('custom_prompt', request.custom_prompt);
    if (request.style) params.append('style', request.style);
    if (request.background) params.append('background', request.background);
    if (request.product_name) params.append('product_name', request.product_name);
    if (request.brand_name) params.append('brand_name', request.brand_name);
    if (request.description) params.append('description', request.description);
    if (request.price) params.append('price', request.price.toString());
    if (request.category) params.append('category', request.category);

    const response = await fetch(`${API_BASE_URL}/api/generate/image?${params}`, {
      method: 'POST'
    });
    return response.json();
  },

  async getGeneratedImages(productId?: string, limit = 20): Promise<GeneratedImage[]> {
    const params = new URLSearchParams();
    if (productId) params.append('product_id', productId);
    if (limit) params.append('limit', limit.toString());

    const response = await fetch(`${API_BASE_URL}/api/generate/images?${params}`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return Array.isArray(data) ? data : [];
  }
};