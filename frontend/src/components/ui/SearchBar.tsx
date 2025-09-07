import { useState } from 'react'
import { SearchIcon } from '@/components/icons'
import Button from './Button'

interface SearchBarProps {
  onSearch: (query: string) => void
  loading?: boolean
  placeholder?: string
}

const SearchBar = ({ 
  onSearch, 
  loading = false, 
  placeholder = "Search products... (e.g., 'running shoes waterproof')" 
}: SearchBarProps) => {
  const [query, setQuery] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      onSearch(query.trim())
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit(e)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="relative flex items-center">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/20 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50"
            disabled={loading}
          />
        </div>
        <div className="ml-4">
          <Button 
            variant="primary" 
            disabled={loading || !query.trim()}
            className="px-8"
          >
            {loading ? (
              <div className="flex items-center">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                Searching...
              </div>
            ) : (
              'Search'
            )}
          </Button>
        </div>
      </div>
    </form>
  )
}

export default SearchBar