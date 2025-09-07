'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { api, Product, GeneratedImage } from '@/lib/api'
import { SearchIcon, PaintIcon, ImageIcon, ArrowRightIcon, StarIcon } from '@/components/icons'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import TabNavigation from '@/components/ui/TabNavigation'
import ProductCard from '@/components/ui/ProductCard'
import SearchBar from '@/components/ui/SearchBar'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import EmptyState from '@/components/ui/EmptyState'

export default function AppPage() {
  const [activeTab, setActiveTab] = useState<'search' | 'generate' | 'gallery'>('search')
  const [products, setProducts] = useState<Product[]>([])
  const [searchResults, setSearchResults] = useState<Product[]>([])
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([])
  const [latestGeneratedImage, setLatestGeneratedImage] = useState<GeneratedImage | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [generateForm, setGenerateForm] = useState({
    productName: '',
    brandName: '',
    description: '',
    price: '',
    category: '',
    style: 'photorealistic',
    background: 'studio',
    customPrompt: ''
  })

  const tabs = [
    { key: 'search', label: 'Templates', icon: <SearchIcon className="w-5 h-5" /> },
    { key: 'generate', label: 'Generate', icon: <PaintIcon className="w-5 h-5" /> },
    { key: 'gallery', label: 'Gallery', icon: <ImageIcon className="w-5 h-5" /> }
  ]

  useEffect(() => {
    loadProducts()
  }, [])

  useEffect(() => {
    if (activeTab === 'gallery') {
      loadGeneratedImages()
    }
    // Clear form state when leaving generate tab
    if (activeTab !== 'generate') {
      setLatestGeneratedImage(null)
      // Reset form to initial state
      setGenerateForm({
        productName: '',
        brandName: '',
        description: '',
        price: '',
        category: '',
        style: 'photorealistic',
        background: 'studio',
        customPrompt: ''
      })
    }
  }, [activeTab])

  const loadProducts = async () => {
    try {
      setError(null)
      const data = await api.getProducts()
      setProducts(data)
    } catch (error) {
      console.error('Failed to load products:', error)
      setError('Failed to load products. Please try again.')
    } finally {
      setInitialLoading(false)
    }
  }

  const loadGeneratedImages = async () => {
    try {
      setError(null)
      const images = await api.getGeneratedImages()
      setGeneratedImages(images)
    } catch (error) {
      console.error('Failed to load generated images:', error)
      setError('Failed to load generated images. Please try again.')
    }
  }

  const handleSearch = async (query: string) => {
    setLoading(true)
    setError(null)
    try {
      const results = await api.searchProducts({ query })
      setSearchResults(results?.products || [])
    } catch (error) {
      console.error('Search failed:', error)
      setError('Search failed. Please try again.')
      setSearchResults([])
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateImage = async (product: Product, customPrompt?: string) => {
    setSelectedProduct(product)
    setActiveTab('generate')
  }

  const handleUseTemplate = (template: any) => {
    setGenerateForm(prev => ({
      ...prev,
      style: template.style.toLowerCase(),
      background: template.background.toLowerCase(),
      category: template.category === 'All' ? '' : template.category,
      customPrompt: template.description
    }))
    setActiveTab('generate')
  }

  const handleGenerateFromForm = async () => {
    setLoading(true)
    setError(null)
    try {
      if (!generateForm.productName.trim()) {
        setError('Product name is required')
        return
      }

      const result = await api.generateImage({ 
        product_id: 'custom-' + Date.now(),
        product_name: generateForm.productName,
        brand_name: generateForm.brandName,
        description: generateForm.description,
        price: generateForm.price ? parseFloat(generateForm.price) : undefined,
        category: generateForm.category,
        style: generateForm.style,
        background: generateForm.background,
        custom_prompt: generateForm.customPrompt
      })
      // Show the generated image in the preview
      const generatedImageData: GeneratedImage = {
        id: result.product_id, // Use product_id as temp id
        product_id: result.product_id,
        image_url: result.image_url,
        prompt_used: result.prompt_used,
        style: generateForm.style,
        background: generateForm.background,
        created_at: result.created_at
      }
      setLatestGeneratedImage(generatedImageData)
      // Don't redirect automatically - let user see the preview first
    } catch (error) {
      console.error('Image generation failed:', error)
      setError('Image generation failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleActualGenerate = async (productId: string, customPrompt?: string) => {
    setLoading(true)
    setError(null)
    try {
      const result = await api.generateImage({ 
        product_id: productId, 
        custom_prompt: customPrompt 
      })
      // Refresh the gallery to get the latest images
      await loadGeneratedImages()
      setActiveTab('gallery')
    } catch (error) {
      console.error('Image generation failed:', error)
      setError('Image generation failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="bg-black/20 backdrop-blur-sm border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-2xl font-bold text-white">
              Visual Product Catalog
            </Link>
            <div className="text-sm text-gray-300 hidden md:block">
              AI-Powered Product Search & Generation
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-xl text-red-300">
            {error}
            <button 
              onClick={() => setError(null)}
              className="ml-2 text-red-200 hover:text-white"
            >
              ×
            </button>
          </div>
        )}

        <TabNavigation 
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />

        {activeTab === 'search' && (
          <div className="space-y-8">
            <Card variant="glass" className="p-6">
              <h2 className="text-2xl font-bold text-white mb-6">Template Gallery</h2>
              <p className="text-gray-300 mb-6">Choose from curated templates and photography styles to jumpstart your product catalog generation.</p>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  id: 1,
                  title: "Professional Electronics",
                  style: "Photorealistic",
                  background: "Studio",
                  category: "Electronics",
                  description: "Clean, professional studio lighting perfect for tech products"
                },
                {
                  id: 2,
                  title: "Lifestyle Fashion",
                  style: "Lifestyle",
                  background: "Urban",
                  category: "Fashion",
                  description: "Urban lifestyle setting with natural lighting for clothing"
                },
                {
                  id: 3,
                  title: "Minimal Product Focus",
                  style: "Minimalist",
                  background: "Studio",
                  category: "All",
                  description: "Clean minimalist approach with focus on product details"
                },
                {
                  id: 4,
                  title: "Artistic Commercial",
                  style: "Artistic",
                  background: "Custom",
                  category: "All",
                  description: "Creative composition with artistic lighting and shadows"
                },
                {
                  id: 5,
                  title: "Sports Action",
                  style: "Photorealistic",
                  background: "Nature",
                  category: "Sports",
                  description: "Dynamic outdoor setting perfect for sports equipment"
                },
                {
                  id: 6,
                  title: "Home & Living",
                  style: "Lifestyle",
                  background: "Lifestyle",
                  category: "Home",
                  description: "Cozy home environment showcasing products in use"
                }
              ].map(template => (
                <Card key={template.id} variant="glass" className="p-6">
                  <div className="bg-white/5 border-2 border-dashed border-white/20 h-40 rounded-xl mb-4 flex items-center justify-center">
                    <div className="text-center">
                      <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                      <span className="text-gray-400 text-sm">Template Preview</span>
                    </div>
                  </div>
                  
                  <h3 className="font-semibold text-white mb-2">{template.title}</h3>
                  <p className="text-gray-300 text-sm mb-4">{template.description}</p>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">Style:</span>
                      <span className="text-purple-300">{template.style}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">Background:</span>
                      <span className="text-blue-300">{template.background}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-400">Category:</span>
                      <span className="text-green-300">{template.category}</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      variant="primary" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => handleUseTemplate(template)}
                    >
                      Use Template
                    </Button>
                    <Button variant="outline" size="sm">
                      Preview
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'generate' && (
          <div className="space-y-8">
            <Card variant="glass" className="p-6">
              <h2 className="text-2xl font-bold text-white mb-6">Generate Product Catalog Images</h2>
              <p className="text-gray-300 mb-8">Create AI-powered product visuals from scratch using advanced Gemini 2.5 Flash Image technology.</p>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-3">
                      Product Name <span className="text-red-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={generateForm.productName}
                      onChange={(e) => setGenerateForm(prev => ({ ...prev, productName: e.target.value }))}
                      placeholder="e.g., Nike Air Max 270, iPhone 15 Pro, Samsung Galaxy Watch"
                      className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-3">
                      Brand Name
                    </label>
                    <input
                      type="text"
                      value={generateForm.brandName}
                      onChange={(e) => setGenerateForm(prev => ({ ...prev, brandName: e.target.value }))}
                      placeholder="e.g., Nike, Apple, Samsung, Sony"
                      className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-3">
                      Product Description
                    </label>
                    <textarea
                      rows={3}
                      value={generateForm.description}
                      onChange={(e) => setGenerateForm(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Describe your product... (leave empty to auto-generate description)"
                      className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-3">
                        Price ($)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={generateForm.price}
                        onChange={(e) => setGenerateForm(prev => ({ ...prev, price: e.target.value }))}
                        placeholder="299.99"
                        className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-3">
                        Category
                      </label>
                      <input
                        type="text"
                        value={generateForm.category}
                        onChange={(e) => setGenerateForm(prev => ({ ...prev, category: e.target.value }))}
                        placeholder="Electronics, Fashion, Sports"
                        className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-3">
                        Generation Style
                      </label>
                      <select 
                        value={generateForm.style}
                        onChange={(e) => setGenerateForm(prev => ({ ...prev, style: e.target.value }))}
                        className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50"
                      >
                        <option value="photorealistic" className="bg-slate-800">Photorealistic</option>
                        <option value="artistic" className="bg-slate-800">Artistic</option>
                        <option value="minimalist" className="bg-slate-800">Minimalist</option>
                        <option value="lifestyle" className="bg-slate-800">Lifestyle</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-3">
                        Background Setting
                      </label>
                      <select 
                        value={generateForm.background}
                        onChange={(e) => setGenerateForm(prev => ({ ...prev, background: e.target.value }))}
                        className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50"
                      >
                        <option value="studio" className="bg-slate-800">Studio</option>
                        <option value="lifestyle" className="bg-slate-800">Lifestyle</option>
                        <option value="nature" className="bg-slate-800">Nature</option>
                        <option value="urban" className="bg-slate-800">Urban</option>
                        <option value="custom" className="bg-slate-800">Custom</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-3">
                      Custom Prompt & Additional Details
                    </label>
                    <textarea
                      rows={3}
                      value={generateForm.customPrompt}
                      onChange={(e) => setGenerateForm(prev => ({ ...prev, customPrompt: e.target.value }))}
                      placeholder="Add specific details for your product image... (e.g., 'professional lighting, modern minimalist setting, high-end commercial photography, 4K quality')"
                      className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 resize-none"
                    />
                  </div>

                  <Button
                    variant="primary"
                    onClick={handleGenerateFromForm}
                    disabled={loading || !generateForm.productName.trim()}
                    className="w-full"
                  >
                    {loading ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Generating Product Catalog Image...
                      </>
                    ) : (
                      <>
                        <PaintIcon className="w-5 h-5 mr-2" />
                        Generate Product Catalog Image
                      </>
                    )}
                  </Button>
                </div>

                <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                  <h3 className="text-lg font-semibold text-white mb-4">Generated Image Preview</h3>
                  <div className="space-y-4">
                    <div className="bg-white/5 border-2 border-dashed border-white/20 h-64 rounded-xl flex items-center justify-center overflow-hidden">
                      {loading ? (
                        <div className="text-center">
                          <LoadingSpinner size="lg" className="mx-auto mb-4" />
                          <p className="text-purple-300 text-sm">Generating high-quality product image...</p>
                          <p className="text-gray-400 text-xs mt-2">This may take 10-30 seconds</p>
                        </div>
                      ) : latestGeneratedImage ? (
                        <div className="w-full h-full">
                          <img
                            src={`http://localhost:8000${latestGeneratedImage.image_url}`}
                            alt="Generated product image"
                            className="w-full h-full object-cover rounded-xl"
                            onError={(e) => {
                              console.error('Failed to load preview image');
                            }}
                          />
                        </div>
                      ) : (
                        <div className="text-center">
                          <ImageIcon className="w-16 h-16 text-gray-400 mx-auto mb-3" />
                          <p className="text-gray-400 text-sm">Your generated product catalog image</p>
                          <p className="text-gray-500 text-xs">will appear here</p>
                        </div>
                      )}
                    </div>
                    
                    {latestGeneratedImage ? (
                      <div className="space-y-3">
                        <div className="bg-green-500/20 rounded-lg p-3 border border-green-500/30">
                          <p className="text-green-300 text-sm font-medium">✓ Image Generated Successfully!</p>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <Button 
                            variant="primary" 
                            size="sm"
                            onClick={async () => {
                              await loadGeneratedImages()
                              setActiveTab('gallery')
                            }}
                          >
                            View in Gallery
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => {
                              window.open(`http://localhost:8000${latestGeneratedImage.image_url}`, '_blank')
                            }}
                          >
                            Open Image
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                        <h4 className="text-sm font-medium text-purple-300 mb-2">AI Generation Tips:</h4>
                        <ul className="text-xs text-gray-400 space-y-1">
                          <li>• Be specific with product names and brands</li>
                          <li>• Detailed descriptions generate better images</li>
                          <li>• Custom prompts enhance visual quality</li>
                          <li>• Generated images are 1024px high resolution</li>
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'gallery' && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">
                Generated Images ({generatedImages.length})
              </h2>
              {generatedImages.length > 0 && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => setGeneratedImages([])}
                >
                  Clear All
                </Button>
              )}
            </div>

            {generatedImages.length === 0 ? (
              <EmptyState
                icon={<ImageIcon className="w-12 h-12 text-pink-400" />}
                title="No Generated Images Yet"
                description="Generate your first product image to see it here. All your AI-created visuals will be stored in this gallery."
                action={{
                  label: "Browse Templates",
                  onClick: () => setActiveTab('search')
                }}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {generatedImages.map((img, index) => {
                  // Extract product info from prompt
                  const extractProductInfo = (prompt: string) => {
                    // Look for pattern: "Product photography of [NAME] by [BRAND]"
                    const match = prompt.match(/Product photography of (.+?) by (.+?)\./);
                    if (match) {
                      return {
                        name: match[1].trim(),
                        brand: match[2].trim()
                      };
                    }
                    // Fallback: use product_id
                    return {
                      name: img.product_id.replace('custom-', '').slice(0, 10) + '...',
                      brand: 'Custom Product'
                    };
                  };

                  const productInfo = extractProductInfo(img.prompt_used);
                  
                  return (
                    <Card key={img.id || index} variant="glass" className="p-0 overflow-hidden group hover:scale-105 transition-transform duration-200">
                      <div className="relative">
                        <div className="h-56 overflow-hidden">
                          <img
                            src={`http://localhost:8000${img.image_url}`}
                            alt={`${productInfo.name} by ${productInfo.brand}`}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                            onError={(e) => {
                              console.error('Failed to load image:', img.image_url);
                              e.currentTarget.style.display = 'none';
                              e.currentTarget.nextElementSibling.style.display = 'flex';
                            }}
                          />
                          <div className="w-full h-full bg-white/5 border-2 border-dashed border-white/20 items-center justify-center hidden">
                            <div className="text-center">
                              <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                              <span className="text-gray-400 text-sm">Failed to load</span>
                            </div>
                          </div>
                        </div>
                        
                        {/* Overlay with download button on hover */}
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                          <Button 
                            variant="primary"
                            size="sm"
                            onClick={() => {
                              window.open(`http://localhost:8000${img.image_url}`, '_blank');
                            }}
                            className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-200"
                          >
                            <ImageIcon className="w-4 h-4 mr-2" />
                            View Image
                          </Button>
                        </div>
                      </div>
                      
                      <div className="p-4 space-y-2">
                        <h3 className="font-semibold text-white text-sm leading-tight" style={{
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden'
                        }}>
                          {productInfo.name}
                        </h3>
                        <p className="text-gray-400 text-xs">
                          by {productInfo.brand}
                        </p>
                        <div className="flex items-center justify-between pt-2">
                          <div className="text-xs text-gray-500">
                            {new Date(img.created_at).toLocaleDateString()}
                          </div>
                          <div className="flex items-center space-x-1">
                            <span className="text-xs bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-300 px-2 py-1 rounded-full border border-purple-500/20">
                              AI Generated
                            </span>
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}