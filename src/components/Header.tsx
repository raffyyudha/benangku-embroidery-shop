import { Search, ShoppingCart, Heart, User, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function Header() {
  return (
    <header className="bg-white border-b border-gray-200">
      {/* Top banner */}
      <div className="bg-orange-100 px-4 py-2 text-center text-sm">
        <span className="text-gray-700">Free shipping on orders over $50</span>
      </div>

      {/* Main header */}
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" className="md:hidden">
              <Menu className="h-5 w-5" />
            </Button>
            <div className="text-3xl font-bold text-orange-500">
              Etsy
            </div>
          </div>

          {/* Search bar */}
          <div className="flex-1 max-w-2xl mx-8">
            <div className="relative">
              <Input
                type="text"
                placeholder="Search for anything"
                className="w-full pl-4 pr-12 py-2 border-2 border-gray-900 rounded-full"
              />
              <Button
                size="sm"
                className="absolute right-1 top-1 bottom-1 bg-orange-500 hover:bg-orange-600 rounded-full px-4"
              >
                <Search className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Right menu */}
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" className="hidden md:flex">
              Sign in
            </Button>
            <Button variant="ghost" size="sm">
              <Heart className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="sm">
              <User className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="sm" className="relative">
              <ShoppingCart className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                0
              </span>
            </Button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="hidden md:flex items-center space-x-6 mt-4 pt-4 border-t border-gray-100">
          <a href="#" className="text-sm hover:text-orange-500">Jewelry & Accessories</a>
          <a href="#" className="text-sm hover:text-orange-500">Clothing & Shoes</a>
          <a href="#" className="text-sm hover:text-orange-500">Home & Living</a>
          <a href="#" className="text-sm hover:text-orange-500">Wedding & Party</a>
          <a href="#" className="text-sm hover:text-orange-500">Toys & Entertainment</a>
          <a href="#" className="text-sm hover:text-orange-500">Art & Collectibles</a>
          <a href="#" className="text-sm hover:text-orange-500">Craft Supplies</a>
        </nav>
      </div>
    </header>
  )
}
