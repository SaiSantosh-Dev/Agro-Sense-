import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const Home = () => {
  const { user } = useAuth()

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-agro-green-50 via-white to-agro-green-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold text-agro-green-800 mb-4">
              Agro Sense
            </h1>
            <p className="text-2xl md:text-3xl text-agro-green-700 mb-2">
              Smart Crop Intelligence Platform
            </p>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
              Harness the power of machine learning to make data-driven crop recommendations 
              and optimize your agricultural yield.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {user ? (
                <Link to="/dashboard" className="btn-primary text-lg px-8 py-3">
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn-primary text-lg px-8 py-3">
                    Get Started
                  </Link>
                  <Link to="/about" className="btn-secondary text-lg px-8 py-3">
                    Learn More
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-agro-green-800 mb-12">
            Why Choose Agro Sense?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="card text-center">
              <div className="text-4xl mb-4">🤖</div>
              <h3 className="text-xl font-semibold text-agro-green-700 mb-2">
                AI-Powered Predictions
              </h3>
              <p className="text-gray-600">
                Advanced machine learning algorithms analyze soil and climate data 
                to recommend the best crops for your land.
              </p>
            </div>
            <div className="card text-center">
              <div className="text-4xl mb-4">📊</div>
              <h3 className="text-xl font-semibold text-agro-green-700 mb-2">
                Data-Driven Insights
              </h3>
              <p className="text-gray-600">
                Make informed decisions based on comprehensive analysis of 
                nitrogen, phosphorus, potassium, temperature, humidity, pH, and rainfall.
              </p>
            </div>
            <div className="card text-center">
              <div className="text-4xl mb-4">🌱</div>
              <h3 className="text-xl font-semibold text-agro-green-700 mb-2">
                Maximize Yield
              </h3>
              <p className="text-gray-600">
                Optimize your agricultural output by selecting crops that are 
                perfectly suited to your specific environmental conditions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 bg-agro-green-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-agro-green-800 mb-12">
            Key Benefits
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-agro-green-600 rounded-full flex items-center justify-center text-white font-bold">
                  ✓
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-agro-green-700 mb-1">
                  Accurate Recommendations
                </h3>
                <p className="text-gray-600">
                  Our Random Forest model has been trained on extensive agricultural data 
                  to provide highly accurate crop recommendations.
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-agro-green-600 rounded-full flex items-center justify-center text-white font-bold">
                  ✓
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-agro-green-700 mb-1">
                  Easy to Use
                </h3>
                <p className="text-gray-600">
                  Simple, intuitive interface that makes crop recommendation accessible 
                  to farmers of all technical backgrounds.
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-agro-green-600 rounded-full flex items-center justify-center text-white font-bold">
                  ✓
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-agro-green-700 mb-1">
                  Secure & Private
                </h3>
                <p className="text-gray-600">
                  Your data is protected with secure authentication and encrypted storage. 
                  Your information stays private.
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-agro-green-600 rounded-full flex items-center justify-center text-white font-bold">
                  ✓
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-agro-green-700 mb-1">
                  Free to Use
                </h3>
                <p className="text-gray-600">
                  Get started today with no cost. Create your account and start 
                  making smarter crop decisions immediately.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-agro-green-700 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to Optimize Your Crop Selection?
          </h2>
          <p className="text-xl text-agro-green-100 mb-8">
            Join thousands of farmers making data-driven decisions with Agro Sense.
          </p>
          {!user && (
            <Link to="/register" className="btn-primary bg-white text-agro-green-700 hover:bg-gray-100 text-lg px-8 py-3 inline-block">
              Create Free Account
            </Link>
          )}
        </div>
      </section>
    </div>
  )
}

export default Home
