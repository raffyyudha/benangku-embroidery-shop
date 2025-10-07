import { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Slider } from '@/components/ui/slider'
import { Filter, Grid3X3, List } from 'lucide-react'

interface ShopLayoutProps {
  children: ReactNode
}

export default function ShopLayout({ children }: ShopLayoutProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex gap-8">
        {/* Left Sidebar */}
        <aside className="w-64 space-y-6">
          {/* Shop Info */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold text-gray-800 mb-2">Shop owner</h3>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-orange-200 rounded-full flex items-center justify-center">
                <span className="text-orange-600 font-bold">B</span>
              </div>
              <div>
                <p className="font-medium text-gray-800">BenangkuEmbroidery</p>
                <p className="text-sm text-gray-600">Owner of BenangkuEmbroidery</p>
              </div>
            </div>
            <Button className="w-full mt-3" size="sm">Message</Button>
          </div>

          {/* Filters */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4" />
              <h3 className="font-semibold text-gray-800">Filters</h3>
            </div>

            {/* Price Range */}
            <div>
              <h4 className="font-medium text-gray-700 mb-2">Price</h4>
              <div className="space-y-2">
                <Slider defaultValue={[10]} max={100} step={1} className="w-full" />
                <div className="flex justify-between text-sm text-gray-600">
                  <span>$0</span>
                  <span>$100+</span>
                </div>
              </div>
            </div>

            {/* Categories */}
            <div>
              <h4 className="font-medium text-gray-700 mb-2">Category</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox id="animals" defaultChecked />
                  <label htmlFor="animals" className="text-sm text-gray-600">Animals (156)</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="flowers" />
                  <label htmlFor="flowers" className="text-sm text-gray-600">Flowers (89)</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="seasonal" />
                  <label htmlFor="seasonal" className="text-sm text-gray-600">Seasonal (67)</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="patterns" />
                  <label htmlFor="patterns" className="text-sm text-gray-600">Patterns (134)</label>
                </div>
              </div>
            </div>

            {/* File Format */}
            <div>
              <h4 className="font-medium text-gray-700 mb-2">File Format</h4>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox id="dst" defaultChecked />
                  <label htmlFor="dst" className="text-sm text-gray-600">DST</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="jef" />
                  <label htmlFor="jef" className="text-sm text-gray-600">JEF</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="pes" />
                  <label htmlFor="pes" className="text-sm text-gray-600">PES</label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="vp3" />
                  <label htmlFor="vp3" className="text-sm text-gray-600">VP3</label>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1">
          {/* Sort and View Options */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">446 results</span>
              <select className="text-sm border border-gray-300 rounded px-3 py-1">
                <option>Most Relevant</option>
                <option>Newest</option>
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm">
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {children}
        </main>
      </div>
    </div>
  )
}
