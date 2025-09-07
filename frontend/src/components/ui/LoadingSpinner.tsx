interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const LoadingSpinner = ({ size = 'md', className = '' }: LoadingSpinnerProps) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  }

  return (
    <div className={`${sizes[size]} ${className}`}>
      <div className="relative">
        <div className="w-full h-full border-2 border-purple-500/20 rounded-full"></div>
        <div className="absolute top-0 left-0 w-full h-full border-2 border-transparent border-t-purple-500 rounded-full animate-spin"></div>
      </div>
    </div>
  )
}

export default LoadingSpinner