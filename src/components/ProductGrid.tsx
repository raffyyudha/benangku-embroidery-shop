import { Heart, Star, ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

const products = [
  {
    id: 1,
    title: "Cute Bear with Flowers Embroidery Design",
    price: "$4.50",
    originalPrice: "$6.00",
    image: "https://i.etsystatic.com/40940983/r/il/2e7755/5975595556/il_570xN.5975595556_2woj.jpg",
    rating: 5,
    reviews: 234,
    bestseller: true
  },
  {
    id: 2,
    title: "Floral Teddy Bear Machine Embroidery",
    price: "$3.75",
    image: "http://swpea.com/cdn/shop/files/CuteEmbroideredTeddybearwithFlowersSet5x56x67x78x8.png?v=1713498209&width=2048",
    rating: 5,
    reviews: 189,
    bestseller: false
  },
  {
    id: 3,
    title: "Sleeping Bear on Cloud Embroidery",
    price: "$4.25",
    image: "https://i.etsystatic.com/56540507/r/il/b7c72c/6682416625/il_570xN.6682416625_rnar.jpg",
    rating: 5,
    reviews: 156,
    bestseller: false
  },
  {
    id: 4,
    title: "Animals with Flowers Collection",
    price: "$12.99",
    originalPrice: "$15.99",
    image: "http://swpea.com/cdn/shop/files/CuteEmbroideredAnimalswithFlowersSet5x56x67x78x8copy.png?v=1713496097&width=2048",
    rating: 5,
    reviews: 298,
    bestseller: true
  },
  {
    id: 5,
    title: "Cute Kitten with Flowers Design",
    price: "$3.95",
    image: "https://swpea.com/cdn/shop/files/CuteEmbroideredKittenwithFlowerscopy.png?v=1755666683&width=850",
    rating: 4,
    reviews: 167,
    bestseller: false
  },
  {
    id: 6,
    title: "Panda Bear Bamboo Embroidery",
    price: "$4.10",
    image: "https://i.etsystatic.com/40940983/r/il/851197/6615828963/il_570xN.6615828963_42dc.jpg",
    rating: 5,
    reviews: 145,
    bestseller: false
  },
  {
    id: 7,
    title: "Teddy Bear with Hat Embroidery",
    price: "$3.85",
    image: "https://i.etsystatic.com/40940983/r/il/cd7f68/6023667841/il_570xN.6023667841_96fg.jpg",
    rating: 5,
    reviews: 203,
    bestseller: false
  },
  {
    id: 8,
    title: "Forest Animals Collection Set",
    price: "$8.50",
    originalPrice: "$11.00",
    image: "https://swpea.com/cdn/shop/files/CuteEmbroideredAnimalswithFlowersSet5x56x67x78x8copy_grande.png?v=1713496097",
    rating: 5,
    reviews: 276,
    bestseller: true
  },
  {
    id: 9,
    title: "Spring Flowers Bear Design",
    price: "$4.15",
    image: "https://swpea.com/cdn/shop/files/CuteEmbroideredTeddyBearwithFlowerscopy_48df08d1-6c2c-4207-8931-74e5f0095cdb.png?v=1755666520&width=850",
    rating: 4,
    reviews: 128,
    bestseller: false
  },
  {
    id: 10,
    title: "Vintage Bear Pattern",
    price: "$3.65",
    image: "https://i.etsystatic.com/40940983/r/il/2e7755/5975595556/il_570xN.5975595556_2woj.jpg",
    rating: 5,
    reviews: 191,
    bestseller: false
  },
  {
    id: 11,
    title: "Autumn Bear with Leaves",
    price: "$4.35",
    image: "https://i.etsystatic.com/56540507/r/il/b7c72c/6682416625/il_570xN.6682416625_rnar.jpg",
    rating: 5,
    reviews: 164,
    bestseller: false
  },
  {
    id: 12,
    title: "Christmas Bear Collection",
    price: "$6.75",
    originalPrice: "$9.00",
    image: "http://swpea.com/cdn/shop/files/CuteEmbroideredTeddybearwithFlowersSet5x56x67x78x8.png?v=1713498209&width=2048",
    rating: 5,
    reviews: 312,
    bestseller: true
  }
]

export default function ProductGrid() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product) => (
        <Card key={product.id} className="group hover:shadow-lg transition-shadow">
          <CardContent className="p-0">
            <div className="relative">
              <img
                src={product.image}
                alt={product.title}
                className="w-full h-48 object-cover rounded-t-lg"
              />
              {product.bestseller && (
                <span className="absolute top-2 left-2 bg-orange-500 text-white text-xs px-2 py-1 rounded">
                  Bestseller
                </span>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white hover:bg-gray-100"
              >
                <Heart className="h-4 w-4" />
              </Button>
            </div>

            <div className="p-4">
              <h3 className="text-sm font-medium text-gray-800 mb-2 line-clamp-2">
                {product.title}
              </h3>

              <div className="flex items-center space-x-1 mb-2">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3 w-3 ${
                        i < product.rating ? 'fill-orange-400 text-orange-400' : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs text-gray-600">({product.reviews})</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-gray-900">{product.price}</span>
                  {product.originalPrice && (
                    <span className="text-sm text-gray-500 line-through">
                      {product.originalPrice}
                    </span>
                  )}
                </div>
                <Button size="sm" variant="outline" className="opacity-0 group-hover:opacity-100 transition-opacity">
                  <ShoppingCart className="h-3 w-3 mr-1" />
                  Add
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
