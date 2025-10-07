import { Star, User } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

const reviews = [
  {
    id: 1,
    author: "Sarah M.",
    rating: 5,
    date: "Oct 3, 2024",
    content: "Beautiful embroidery design! The bear is so cute and the flowers add a perfect touch. Easy to download and use with my embroidery machine.",
    helpful: 12,
    avatar: "S"
  },
  {
    id: 2,
    author: "Jennifer L.",
    rating: 5,
    date: "Oct 1, 2024",
    content: "Amazing quality designs! I've purchased several from this shop and they always turn out perfectly. The detail in the bear's face is incredible.",
    helpful: 8,
    avatar: "J"
  },
  {
    id: 3,
    author: "Maria C.",
    rating: 5,
    date: "Sep 28, 2024",
    content: "Fast delivery and excellent customer service. The embroidery file worked perfectly with my machine. Will definitely buy more designs!",
    helpful: 15,
    avatar: "M"
  },
  {
    id: 4,
    author: "Linda K.",
    rating: 4,
    date: "Sep 25, 2024",
    content: "Very cute design! My granddaughter loved the embroidered bear on her jacket. The instructions were clear and easy to follow.",
    helpful: 6,
    avatar: "L"
  },
  {
    id: 5,
    author: "Amanda R.",
    rating: 5,
    date: "Sep 22, 2024",
    content: "Perfect for my baby's quilt project. The size options are great and the quality is excellent. Highly recommend this seller!",
    helpful: 9,
    avatar: "A"
  },
  {
    id: 6,
    author: "Patricia D.",
    rating: 5,
    date: "Sep 20, 2024",
    content: "Beautiful designs and great value for money. I've made several items with these patterns and they always get compliments.",
    helpful: 11,
    avatar: "P"
  }
]

export default function ReviewsSection() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12 bg-gray-50">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Customer Reviews</h2>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-5 w-5 fill-orange-400 text-orange-400" />
              ))}
            </div>
            <span className="text-lg font-semibold">4.9 out of 5</span>
          </div>
          <span className="text-gray-600">Based on 2,847 reviews</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reviews.map((review) => (
          <Card key={review.id} className="bg-white">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-orange-200 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-orange-600 font-bold text-sm">{review.avatar}</span>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">{review.author}</h4>
                    <span className="text-sm text-gray-500">{review.date}</span>
                  </div>

                  <div className="flex items-center space-x-1 mb-3">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < review.rating ? 'fill-orange-400 text-orange-400' : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>

                  <p className="text-gray-700 text-sm mb-3">{review.content}</p>

                  <div className="flex items-center justify-between">
                    <button className="text-sm text-gray-500 hover:text-gray-700">
                      Helpful ({review.helpful})
                    </button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="text-center mt-8">
        <button className="text-orange-500 hover:text-orange-600 font-medium">
          See all reviews →
        </button>
      </div>
    </div>
  )
}
