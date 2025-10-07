import { Star, Heart, MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function ShopBanner() {
  return (
    <div className="bg-gradient-to-r from-orange-50 to-pink-50 border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Shop header with decorative elements */}
        <div className="relative">
          {/* Decorative floral elements */}
          <div className="absolute left-0 top-0 opacity-30">
            <svg width="120" height="80" viewBox="0 0 120 80" fill="none">
              <path d="M20 40C30 20, 50 20, 60 40C70 20, 90 20, 100 40" stroke="#f97316" strokeWidth="2" fill="none"/>
              <circle cx="25" cy="35" r="8" fill="#fbbf24"/>
              <circle cx="35" cy="30" r="6" fill="#f87171"/>
              <circle cx="45" cy="32" r="7" fill="#fb7185"/>
              <circle cx="75" cy="30" r="6" fill="#fbbf24"/>
              <circle cx="85" cy="35" r="8" fill="#f87171"/>
              <circle cx="95" cy="32" r="7" fill="#fb7185"/>
            </svg>
          </div>

          <div className="absolute right-0 top-0 opacity-30">
            <svg width="120" height="80" viewBox="0 0 120 80" fill="none">
              <path d="M20 40C30 60, 50 60, 60 40C70 60, 90 60, 100 40" stroke="#f97316" strokeWidth="2" fill="none"/>
              <circle cx="25" cy="45" r="8" fill="#fbbf24"/>
              <circle cx="35" cy="50" r="6" fill="#f87171"/>
              <circle cx="45" cy="48" r="7" fill="#fb7185"/>
              <circle cx="75" cy="50" r="6" fill="#fbbf24"/>
              <circle cx="85" cy="45" r="8" fill="#f87171"/>
              <circle cx="95" cy="48" r="7" fill="#fb7185"/>
            </svg>
          </div>

          {/* Main shop title */}
          <div className="text-center">
            <h1 className="text-6xl font-bold text-gray-800 tracking-wide mb-4">
              BENANGKU
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Handcrafted embroidery designs featuring adorable animals, flowers, and decorative patterns.
              Perfect for clothing, accessories, and home decor projects.
            </p>
          </div>
        </div>

        {/* Shop stats and actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between mt-8 pt-6 border-t border-gray-200">
          <div className="flex items-center space-x-6 mb-4 sm:mb-0">
            <div className="flex items-center space-x-1">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-orange-400 text-orange-400" />
                ))}
              </div>
              <span className="text-sm text-gray-600">(2,847 reviews)</span>
            </div>
            <span className="text-sm text-gray-600">|</span>
            <span className="text-sm text-gray-600">4,526 sales</span>
          </div>

          <div className="flex items-center space-x-3">
            <Button variant="outline" size="sm">
              <Heart className="h-4 w-4 mr-2" />
              Favorite shop
            </Button>
            <Button variant="outline" size="sm">
              <MessageCircle className="h-4 w-4 mr-2" />
              Contact shop owner
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
