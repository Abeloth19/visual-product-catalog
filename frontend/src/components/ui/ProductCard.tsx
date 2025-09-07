import { Product } from '@/lib/api'
import { StarIcon } from '@/components/icons'
import Button from './Button'
import Card from './Card'

interface ProductCardProps {
  product: Product
  onGenerateImage: (product: Product) => void
}

const ProductCard = ({ product, onGenerateImage }: ProductCardProps) => {
  return (
    <Card variant="glass" className="p-6">
      <div className="flex flex-col h-full">
        <div className="flex-1">
          <div className="flex items-start justify-between mb-3">
            <h3 className="font-semibold text-lg text-white">
              {product.name}
            </h3>
            <div className="flex items-center space-x-1 text-yellow-400">
              <StarIcon className="w-4 h-4 fill-current" />
              <span className="text-sm text-gray-300">{product.rating}</span>
            </div>
          </div>
          
          <p className="text-gray-300 text-sm mb-4 line-clamp-3 leading-relaxed">
            {product.description}
          </p>
          
          <div className="flex items-center justify-between mb-4">
            <span className="text-2xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
              ${product.price}
            </span>
            <span className="px-3 py-1 bg-purple-500/20 text-purple-300 text-xs rounded-full font-medium capitalize">
              {product.category}
            </span>
          </div>
          
          {product.features && product.features.length > 0 && (
            <div className="mb-4">
              <div className="flex flex-wrap gap-1">
                {product.features.slice(0, 3).map((feature, index) => (
                  <span 
                    key={index}
                    className="px-2 py-1 bg-white/5 text-gray-400 text-xs rounded border border-white/10"
                  >
                    {feature}
                  </span>
                ))}
                {product.features.length > 3 && (
                  <span className="px-2 py-1 text-gray-500 text-xs">
                    +{product.features.length - 3} more
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
        
        <div className="pt-4 border-t border-white/10">
          <Button 
            variant="primary" 
            size="sm" 
            className="w-full"
            onClick={() => onGenerateImage(product)}
          >
            Generate Image
            <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </Button>
        </div>
      </div>
    </Card>
  )
}

export default ProductCard