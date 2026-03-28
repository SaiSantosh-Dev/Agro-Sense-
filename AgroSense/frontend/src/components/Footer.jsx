const Footer = () => {
  return (
    <footer className="bg-agro-green-800 text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">🌾 Agro Sense</h3>
            <p className="text-agro-green-200">
              Smart Crop Intelligence Platform for modern agriculture.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-agro-green-200">
              <li><a href="/" className="hover:text-white transition-colors">Home</a></li>
              <li><a href="/about" className="hover:text-white transition-colors">About</a></li>
              <li><a href="/contact" className="hover:text-white transition-colors">Contact</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Contact</h4>
            <p className="text-agro-green-200">
              Email: info@agrosense.com<br />
              Phone: +1 (555) 123-4567
            </p>
          </div>
        </div>
        <div className="border-t border-agro-green-700 mt-8 pt-6 text-center text-agro-green-200">
          <p>&copy; {new Date().getFullYear()} Agro Sense. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
