# Visual Product Catalog Assistant

AI-powered product catalog with RAG search and image generation using Gemini 2.5 Flash Image.

## Features

- 🔍 **RAG Search** - Semantic product search with natural language queries
- 🎨 **AI Image Generation** - Create custom product mockups with Gemini 2.5 Flash Image
- 📱 **Modern UI** - Clean, responsive interface built with Next.js and Tailwind CSS
- ⚡ **Fast & Lightweight** - No database required, runs on JSON files

## Tech Stack

**Frontend:**
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- React

**Backend:**
- FastAPI (Python)
- LangChain
- ChromaDB (vector storage)
- Google Gemini AI

## Quick Start

### Prerequisites
- Node.js 18+
- Python 3.9+
- Google AI Studio API key

### Installation

1. **Clone and setup:**
```bash
git clone <repo-url>
cd visual-product-catalog
```

2. **Backend setup:**
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Add your GOOGLE_API_KEY to .env
```

3. **Frontend setup:**
```bash
cd ../frontend
npm install
cp .env.local.example .env.local
```

### Running the app

1. **Start backend:**
```bash
cd backend
uvicorn app.main:app --reload --port 8000
```

2. **Start frontend:**
```bash
cd frontend
npm run dev
```

Visit `http://localhost:3000` to see the app!

## Project Structure

```
visual-product-catalog/
├── backend/           # FastAPI backend
├── frontend/          # Next.js frontend  
├── data/             # Sample product data
└── scripts/          # Setup utilities
```

## Usage

1. **Landing Page** (`/`) - Learn about the app
2. **Main App** (`/app`) - Search products and generate images
3. **Image Generation** - Create custom product visuals

## Environment Variables

See `.env.example` files in backend and frontend directories.

## License

MIT