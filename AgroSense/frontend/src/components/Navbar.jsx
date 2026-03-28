import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const Navbar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  // Reading 'te' from googtrans cookie
  const isTelugu = document.cookie.includes('googtrans=/en/te');

  const toggleLanguage = () => {
    if (isTelugu) {
      document.cookie = 'googtrans=/en/en; path=/; max-age=31536000';
    } else {
      document.cookie = 'googtrans=/en/te; path=/; max-age=31536000';
    }
    window.location.reload();
  }

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center space-x-2">
              <span className="text-2xl font-bold text-agro-green-700">🌾 Agro Sense</span>
            </Link>
            <button
              onClick={toggleLanguage}
              className="notranslate bg-yellow-100 hover:bg-yellow-200 text-yellow-800 font-bold py-1 px-3 rounded-full text-xs shadow-sm border border-yellow-300 transition-colors"
            >
              {isTelugu ? 'English' : 'తెలుగు'}
            </button>
          </div>
          
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-gray-700 hover:text-agro-green-600 transition-colors">
              Home
            </Link>
            <Link to="/about" className="text-gray-700 hover:text-agro-green-600 transition-colors">
              About
            </Link>
            <Link to="/contact" className="text-gray-700 hover:text-agro-green-600 transition-colors">
              Contact
            </Link>
            
            {user ? (
              <>
                <Link to="/dashboard" className="text-gray-700 hover:text-agro-green-600 transition-colors">
                  Dashboard
                </Link>
                <Link to="/chat" className="text-gray-700 hover:text-agro-green-600 transition-colors font-semibold">
                  AI Assistant
                </Link>
                <Link to="/profile" className="text-gray-700 hover:text-agro-green-600 transition-colors">
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="btn-secondary text-sm"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-700 hover:text-agro-green-600 transition-colors">
                  Login
                </Link>
                <Link to="/register" className="btn-primary text-sm">
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button className="text-gray-700">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar