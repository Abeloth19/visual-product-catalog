const Footer = () => {
  return (
    <footer className="border-t border-white/10 mt-20">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="text-white font-bold text-xl mb-4 md:mb-0">
            Visual Product Catalog
          </div>
          <div className="text-gray-400 text-sm">
            Built with Next.js, Tailwind CSS & Gemini AI
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer