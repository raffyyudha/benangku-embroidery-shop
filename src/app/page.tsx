import Header from '@/components/Header'
import ShopBanner from '@/components/ShopBanner'
import ShopLayout from '@/components/ShopLayout'
import ProductGrid from '@/components/ProductGrid'
import ReviewsSection from '@/components/ReviewsSection'
import Footer from '@/components/Footer'

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <ShopBanner />
      <ShopLayout>
        <ProductGrid />
      </ShopLayout>
      <ReviewsSection />
      <Footer />
    </div>
  )
}
