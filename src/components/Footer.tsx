import { Facebook, Twitter, Instagram, Youtube } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Shop Info */}
          <div>
            <h3 className="text-lg font-bold text-orange-400 mb-4">Shop</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-orange-400">Gift cards</a></li>
              <li><a href="#" className="hover:text-orange-400">Etsy blog</a></li>
              <li><a href="#" className="hover:text-orange-400">Sitemap</a></li>
              <li><a href="#" className="hover:text-orange-400">Etsy United Kingdom</a></li>
            </ul>
          </div>

          {/* Sell */}
          <div>
            <h3 className="text-lg font-bold text-orange-400 mb-4">Sell</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-orange-400">Sell on Etsy</a></li>
              <li><a href="#" className="hover:text-orange-400">Teams</a></li>
              <li><a href="#" className="hover:text-orange-400">Forums</a></li>
              <li><a href="#" className="hover:text-orange-400">Affiliates</a></li>
            </ul>
          </div>

          {/* About */}
          <div>
            <h3 className="text-lg font-bold text-orange-400 mb-4">About</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-orange-400">Etsy, Inc.</a></li>
              <li><a href="#" className="hover:text-orange-400">Policies</a></li>
              <li><a href="#" className="hover:text-orange-400">Investors</a></li>
              <li><a href="#" className="hover:text-orange-400">Careers</a></li>
            </ul>
          </div>

          {/* Help */}
          <div>
            <h3 className="text-lg font-bold text-orange-400 mb-4">Help</h3>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-orange-400">Help Centre</a></li>
              <li><a href="#" className="hover:text-orange-400">Privacy settings</a></li>
              <li><a href="#" className="hover:text-orange-400">Contact support</a></li>
            </ul>

            {/* Social Media */}
            <div className="mt-6">
              <h4 className="font-medium mb-3">Follow us</h4>
              <div className="flex space-x-3">
                <a href="#" className="text-gray-400 hover:text-orange-400">
                  <Facebook className="h-5 w-5" />
                </a>
                <a href="#" className="text-gray-400 hover:text-orange-400">
                  <Twitter className="h-5 w-5" />
                </a>
                <a href="#" className="text-gray-400 hover:text-orange-400">
                  <Instagram className="h-5 w-5" />
                </a>
                <a href="#" className="text-gray-400 hover:text-orange-400">
                  <Youtube className="h-5 w-5" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom section */}
        <div className="border-t border-gray-800 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="text-3xl font-bold text-orange-500 mb-4 md:mb-0">
              Etsy
            </div>
            <div className="flex items-center space-x-6 text-sm text-gray-400">
              <span>© 2024 Etsy, Inc.</span>
              <a href="#" className="hover:text-orange-400">Terms of Use</a>
              <a href="#" className="hover:text-orange-400">Privacy</a>
              <a href="#" className="hover:text-orange-400">Interest-based ads</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
