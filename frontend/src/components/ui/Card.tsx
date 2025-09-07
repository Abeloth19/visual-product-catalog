import { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  variant?: 'glass' | 'solid' | 'gradient'
  className?: string
  hover?: boolean
}

const Card = ({ 
  children, 
  variant = 'glass', 
  className = '',
  hover = false
}: CardProps) => {
  const baseClasses = "rounded-2xl"
  
  const variants = {
    glass: "bg-white/10 backdrop-blur-sm border border-white/20",
    solid: "bg-white border border-gray-200 shadow-lg",
    gradient: "bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-white/20"
  }
  
  const classes = `${baseClasses} ${variants[variant]} ${className}`
  
  return (
    <div className={classes}>
      {children}
    </div>
  )
}

export default Card