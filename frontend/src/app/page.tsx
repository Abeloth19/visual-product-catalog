import Link from 'next/link'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'
import Footer from '@/components/ui/Footer'
import { SearchIcon, PaintIcon, LightningIcon, ArrowRightIcon } from '@/components/icons'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiM5QzkyQUMiIGZpbGwtb3BhY2l0eT0iMC4xIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIxIi8+PC9nPjwvZz48L3N2Zz4=')] opacity-40"></div>
      
      <div className="relative">
        <nav className="flex justify-between items-center p-6 max-w-7xl mx-auto">
          <div className="text-2xl font-bold text-white">
            VPC
          </div>
          <div className="hidden md:flex space-x-8 text-gray-300">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
            <a href="#demo" className="hover:text-white transition-colors">Demo</a>
          </div>
        </nav>

        <div className="max-w-7xl mx-auto px-6 py-20">
          <div className="text-center max-w-4xl mx-auto mb-20">
            <div className="mb-8">
              <div className="inline-flex items-center px-4 py-2 rounded-full bg-purple-500/20 text-purple-300 text-sm font-medium mb-6">
                ✨ Powered by Gemini 2.5 Flash Image
              </div>
              <h1 className="text-6xl md:text-7xl font-bold text-white mb-6 leading-tight">
                Visual Product
                <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent"> Catalog</span>
              </h1>
              <p className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed">
                Transform your product ideas into stunning visuals with AI. Search, generate, and create professional product images in seconds.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
              <Link href="/app">
                <Button variant="primary" size="lg" className="group">
                  Get Started Free
                  <ArrowRightIcon className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Button variant="outline" size="lg">
                Watch Demo
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-8 max-w-lg mx-auto text-center">
              <div>
                <div className="text-2xl font-bold text-white">12+</div>
                <div className="text-sm text-gray-400">Products</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-white">AI</div>
                <div className="text-sm text-gray-400">Powered</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-white">Free</div>
                <div className="text-sm text-gray-400">To Use</div>
              </div>
            </div>
          </div>

          <div id="features" className="grid md:grid-cols-3 gap-8 mb-20">
            {[
              {
                icon: <SearchIcon className="w-12 h-12 text-purple-400" />,
                title: "Smart Search",
                description: "Find products instantly with AI-powered semantic search that understands context and intent."
              },
              {
                icon: <PaintIcon className="w-12 h-12 text-pink-400" />,
                title: "AI Generation",
                description: "Create professional product mockups and lifestyle images with advanced AI technology."
              },
              {
                icon: <LightningIcon className="w-12 h-12 text-yellow-400" />,
                title: "Lightning Fast",
                description: "Generate high-quality images in seconds. No waiting, no complex setup required."
              }
            ].map((feature, index) => (
              <Card key={index} variant="glass" className="group p-8">
                <div className="mb-6">{feature.icon}</div>
                <h3 className="text-xl font-semibold mb-4 text-white">{feature.title}</h3>
                <p className="text-gray-300 leading-relaxed">{feature.description}</p>
              </Card>
            ))}
          </div>

          <div id="how-it-works" className="bg-white/5 backdrop-blur-sm rounded-3xl p-12 border border-white/10">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-white mb-4">How It Works</h2>
              <p className="text-xl text-gray-300">Three simple steps to create amazing product visuals</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  step: "01",
                  title: "Search Products",
                  description: "Browse our curated database or search for specific products using natural language."
                },
                {
                  step: "02",
                  title: "Customize & Generate",
                  description: "Add custom prompts, select styles, and let AI create stunning product images."
                },
                {
                  step: "03",
                  title: "Download & Use",
                  description: "Get high-resolution images ready for your marketing, presentations, or projects."
                }
              ].map((item, index) => (
                <div key={index} className="text-center relative">
                  {index < 2 && (
                    <div className="hidden md:block absolute top-8 left-full w-full h-0.5 bg-gradient-to-r from-purple-500 to-transparent -translate-y-1/2"></div>
                  )}
                  <div className="bg-gradient-to-r from-purple-600 to-pink-600 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                    <span className="text-white font-bold text-lg">{item.step}</span>
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-3">{item.title}</h3>
                  <p className="text-gray-300 leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="text-center pt-20">
            <h2 className="text-4xl font-bold text-white mb-6">Ready to Get Started?</h2>
            <p className="text-xl text-gray-300 mb-10">Join thousands creating amazing product visuals with AI</p>
            <Link href="/app">
              <Button variant="primary" size="lg">
                Start Creating Now
                <ArrowRightIcon className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </div>

        <Footer />
      </div>
    </div>
  )
}
