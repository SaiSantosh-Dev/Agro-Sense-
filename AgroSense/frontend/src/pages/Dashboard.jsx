import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from '../contexts/AuthContext'
import api from '../services/api'
import { getWeather, getWeatherByCoords, getWeatherAlerts, getPredictedSoilData } from "../services/weatherService";

const SoilHealthCircle = ({ score }) => {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  
  let colorClass = "text-red-500";
  if (score >= 80) colorClass = "text-green-500";
  else if (score >= 60) colorClass = "text-yellow-500";
  else if (score >= 40) colorClass = "text-orange-500";

  return (
    <div className="relative flex items-center justify-center w-32 h-32 mx-auto">
      <svg className="w-full h-full transform -rotate-90">
        <circle
          className="text-gray-200"
          strokeWidth="8"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx="64"
          cy="64"
        />
        <circle
          className={colorClass}
          strokeWidth="8"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx="64"
          cy="64"
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-bold text-gray-800">{score}</span>
        <span className="text-xs text-gray-500 font-bold tracking-wide">/ 100</span>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const { user } = useAuth()
  const navigate = useNavigate();
  const [weather, setWeather] = useState(null)
  const [cityInput, setCityInput] = useState("Hyderabad");
  const [weatherAlerts, setWeatherAlerts] = useState(null);
  const [loadingAlerts, setLoadingAlerts] = useState(false);
  const [soilLoading, setSoilLoading] = useState(false);

  const [formData, setFormData] = useState({
    N: '',
    P: '',
    K: '',
    temperature: '',
    humidity: '',
    ph: '',
    rainfall: '',
    soil_type: '',
    budget: '',
    land_size: '',
    water_availability: ''
  })

  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [farmingPlan, setFarmingPlan] = useState(null)
  const [loadingPlan, setLoadingPlan] = useState(false)

  const calculateSoilHealth = () => {
    const n = parseFloat(formData.N) || 0;
    const p = parseFloat(formData.P) || 0;
    const k = parseFloat(formData.K) || 0;
    const ph = parseFloat(formData.ph) || 0;

    // Check if at least one parameter is entered to show a score
    if (!formData.N && !formData.P && !formData.K && !formData.ph) return 0;

    // Ideal targets (heuristic for a visual 100-point scale)
    let nScore = Math.max(0, 25 - Math.abs(n - 60) * 0.3);
    if(nScore > 25) nScore = 25;
    
    let pScore = Math.max(0, 25 - Math.abs(p - 45) * 0.4);
    if(pScore > 25) pScore = 25;

    let kScore = Math.max(0, 25 - Math.abs(k - 60) * 0.3);
    if(kScore > 25) kScore = 25;
    
    let phScore = Math.max(0, 25 - Math.abs(ph - 6.5) * 5);
    if(phScore > 25) phScore = 25;

    const total = Math.round(nScore + pScore + kScore + phScore);
    return isNaN(total) ? 0 : total;
  };
  
  const healthScore = calculateSoilHealth();

  // Fetch weather when page loads
  useEffect(() => {
    fetchWeatherForCity("Hyderabad");
  }, [])

  const fetchWeatherForCity = (cityName) => {
    getWeather(cityName).then((data) => {
      setWeather(data)
      if (data.city) setCityInput(data.city);
      setFormData((prev) => ({
        ...prev,
        temperature: data.temperature,
        humidity: data.humidity
      }))
    })
  }

  const fetchWeatherForCoords = (lat, lon) => {
    getWeatherByCoords(lat, lon).then((data) => {
      setWeather(data)
      if (data.city) setCityInput(data.city);
      setFormData((prev) => ({
        ...prev,
        temperature: data.temperature,
        humidity: data.humidity
      }))
    })
  }

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          fetchWeatherForCoords(lat, lon);
          setWeatherAlerts(null);
          
          setSoilLoading(true);
          try {
            const soilData = await getPredictedSoilData(lat, lon);
            if (!soilData.error) {
              setFormData((prev) => ({
                ...prev,
                N: soilData.N !== undefined ? soilData.N : prev.N,
                P: soilData.P !== undefined ? soilData.P : prev.P,
                K: soilData.K !== undefined ? soilData.K : prev.K,
                ph: soilData.ph !== undefined ? soilData.ph : prev.ph,
                rainfall: soilData.rainfall !== undefined ? soilData.rainfall : prev.rainfall,
                soil_type: soilData.soil_type || prev.soil_type
              }));
              alert("Baseline soil parameters (N, P, K, pH) and average Rainfall estimated based on your region! Feel free to modify them if you have a recent soil test.");
            }
          } catch (err) {
            console.error("Failed to estimate soil data by coords.", err);
          } finally {
            setSoilLoading(false);
          }
        },
        (err) => alert("Could not get location. " + err.message)
      );
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  }

  const handleCitySearch = (e) => {
    e.preventDefault();
    if (cityInput.trim() !== '') {
      fetchWeatherForCity(cityInput);
      setWeatherAlerts(null); // Reset alerts when city changes
    }
  }

  const handleGetAlerts = async () => {
    setLoadingAlerts(true);
    setWeatherAlerts(null);
    try {
      const data = await getWeatherAlerts(cityInput);
      if (data.error) {
         setWeatherAlerts("Error: " + data.error);
      } else {
         setWeatherAlerts(data.alerts);
      }
    } catch (err) {
      setWeatherAlerts("Error fetching alerts.");
    } finally {
      setLoadingAlerts(false);
    }
  }

  const handleGetCropPlan = () => {
    if (!result || !result.base_crop) return;
    
    // Save to local storage for the new tab to pick up
    const payload = {
        crop: result.base_crop,
        N: formData.N,
        P: formData.P,
        K: formData.K,
        ph: formData.ph,
        temperature: formData.temperature,
        humidity: formData.humidity,
        rainfall: formData.rainfall,
        soil_type: formData.soil_type
    };
    
    localStorage.setItem('agrosense_cultivation_payload', JSON.stringify(payload));
    
    // Open new tab
    window.open('/cultivation-report', '_blank');
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    setError('')
    setResult(null)
    setFarmingPlan(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setResult(null)
    setFarmingPlan(null)
    setLoading(true)

    try {
      const response = await api.post('/predict', {
        N: parseFloat(formData.N),
        P: parseFloat(formData.P),
        K: parseFloat(formData.K),
        temperature: parseFloat(formData.temperature),
        humidity: parseFloat(formData.humidity),
        ph: parseFloat(formData.ph),
        rainfall: parseFloat(formData.rainfall),

        soil_type: formData.soil_type,
        budget: Number(formData.budget),
        land_size: parseFloat(formData.land_size),
        water_availability: formData.water_availability
      })
      setResult(response.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Prediction failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

      <div className="mb-8">
        <h1 className="text-4xl font-bold text-agro-green-800 mb-2">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600">
          Enter your soil and climate parameters to get crop recommendations
        </p>
      </div>

      {/* Location Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between mb-4 gap-4">
        <form onSubmit={handleCitySearch} className="flex gap-2 w-full md:w-auto">
          <input 
            type="text" 
            value={cityInput}
            onChange={(e) => setCityInput(e.target.value)}
            className="input-field py-2 m-0"
            placeholder="Enter City"
          />
          <button type="submit" className="btn-primary py-2 px-4 whitespace-nowrap">Search</button>
        </form>
        <button onClick={handleGetLocation} disabled={soilLoading} className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg shadow whitespace-nowrap w-full md:w-auto flex items-center justify-center gap-2 transition-colors disabled:opacity-50">
          {soilLoading ? "Analyzing Soil..." : "📍 Use My Location"}
        </button>
      </div>

      {/* WEATHER CARD */}
      {weather && (
        <div className="card mb-8 bg-blue-50 border border-blue-200">
          <div className="flex flex-col md:flex-row justify-between mb-4 items-start md:items-center">
            <h2 className="text-xl font-semibold text-blue-700">
              🌦 Current Weather ({weather.city || cityInput})
            </h2>
            <button 
              onClick={handleGetAlerts} 
              disabled={loadingAlerts}
              className="mt-2 md:mt-0 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-2 px-4 rounded-lg shadow text-sm transition-colors"
            >
              {loadingAlerts ? "Loading Alerts..." : "🔔 Get Future Alerts"}
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">

            <div>
              <p className="text-gray-500 text-sm">Temperature</p>
              <p className="text-xl font-bold">{weather.temperature} °C</p>
            </div>

            <div>
              <p className="text-gray-500 text-sm">Humidity</p>
              <p className="text-xl font-bold">{weather.humidity}%</p>
            </div>

            <div>
              <p className="text-gray-500 text-sm">Condition</p>
              <p className="text-xl font-bold">{weather.description}</p>
            </div>

            <div>
              <p className="text-gray-500 text-sm">Wind Speed</p>
              <p className="text-xl font-bold">{weather.wind_speed} m/s</p>
            </div>

          </div>

          {/* AI Alerts Section */}
          {(loadingAlerts || weatherAlerts) && (
             <div className="mt-6 p-4 bg-white rounded-lg border border-blue-100 shadow-sm">
                <h3 className="text-lg font-bold text-yellow-600 mb-3 flex items-center gap-2">
                   🤖 AI Farming Advice for Upcoming Days
                </h3>
                {loadingAlerts ? (
                  <p className="text-gray-500 animate-pulse font-medium">Our AI is analyzing the 5-day forecast...</p>
                ) : (
                  <div className="text-gray-700 whitespace-pre-line text-sm leading-relaxed font-medium">
                     {weatherAlerts}
                  </div>
                )}
             </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Form */}
        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-2xl font-semibold text-agro-green-700 mb-6">
              Crop Recommendation Form
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nitrogen (N)
                  </label>
                  <input
                    type="number"
                    name="N"
                    value={formData.N}
                    onChange={handleChange}
                    required
                    step="any"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phosphorus (P)
                  </label>
                  <input
                    type="number"
                    name="P"
                    value={formData.P}
                    onChange={handleChange}
                    required
                    step="any"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Potassium (K)
                  </label>
                  <input
                    type="number"
                    name="K"
                    value={formData.K}
                    onChange={handleChange}
                    required
                    step="any"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Temperature (°C)
                  </label>
                  <input
                    type="number"
                    name="temperature"
                    value={formData.temperature}
                    onChange={handleChange}
                    required
                    step="any"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Humidity (%)
                  </label>
                  <input
                    type="number"
                    name="humidity"
                    value={formData.humidity}
                    onChange={handleChange}
                    required
                    step="any"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    pH Level
                  </label>
                  <input
                    type="number"
                    name="ph"
                    value={formData.ph}
                    onChange={handleChange}
                    required
                    step="any"
                    className="input-field"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rainfall (mm)
                  </label>
                  <input
                    type="number"
                    name="rainfall"
                    value={formData.rainfall}
                    onChange={handleChange}
                    required
                    step="any"
                    className="input-field"
                  />
                </div>
                {/* Soil Type */}
                <select name="soil_type" onChange={handleChange} className="input-field">
                  <option value="">Select Soil Type</option>

                  <option value="loamy">Loamy</option>
                  <option value="clayey">Clayey</option>
                  <option value="sandy">Sandy</option>
                  <option value="silty">Silty</option>
                  <option value="peaty">Peaty</option>
                  <option value="chalky">Chalky</option>

                  <option value="alluvial">Alluvial</option>
                  <option value="black">Black (Regur)</option>
                  <option value="red">Red Soil</option>
                  <option value="laterite">Laterite</option>
                </select>

                {/* Budget */}
                <input
                  type="number"
                  name="budget"
                  placeholder="Budget (₹)"
                  onChange={handleChange}
                  className="input-field"
                />

                {/* Land Size */}
                <input
                  type="number"
                  name="land_size"
                  placeholder="Land Size (acres)"
                  onChange={handleChange}
                  className="input-field"
                />

                {/* Water Availability */}
                <select name="water_availability" onChange={handleChange} className="input-field">
                  <option value="">Water Availability</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full text-lg py-3"
              >
                {loading ? 'Analyzing...' : 'Get Crop Recommendation'}
              </button>

            </form>
          </div>
        </div>

        {/* Result & Soil Health */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          
          {/* Live Soil Health Card */}
          <div className="card border border-gray-200 bg-white shadow-sm flex flex-col items-center py-6">
            <h2 className="text-xl font-bold text-gray-800 mb-1">Live Soil Health</h2>
            <p className="text-xs text-center text-gray-500 mb-6 px-4">
              Real-time heuristic score based on N, P, K, and pH.
            </p>
            
            <SoilHealthCircle score={healthScore} />
            
            <div className="mt-6 grid grid-cols-4 gap-3 text-center text-sm text-gray-600 w-full px-2">
               <div className="bg-blue-50 py-2 rounded-md border border-blue-100 shadow-sm">
                  <span className="font-bold text-blue-700 block text-lg">{formData.N || '0'}</span>
                  N
               </div>
               <div className="bg-purple-50 py-2 rounded-md border border-purple-100 shadow-sm">
                  <span className="font-bold text-purple-700 block text-lg">{formData.P || '0'}</span>
                  P
               </div>
               <div className="bg-red-50 py-2 rounded-md border border-red-100 shadow-sm">
                  <span className="font-bold text-red-700 block text-lg">{formData.K || '0'}</span>
                  K
               </div>
               <div className="bg-green-50 py-2 rounded-md border border-green-100 shadow-sm">
                  <span className="font-bold text-green-700 block text-lg">{formData.ph || '0'}</span>
                  pH
               </div>
            </div>
          </div>

          <div className="card bg-gradient-to-br from-agro-green-50 to-agro-green-100 border-2 border-agro-green-200">
            <h2 className="text-2xl font-semibold text-agro-green-800 mb-4">
              Recommendation
            </h2>

            {result && result.recommendations ? (
              <div className="space-y-4">

                {/* Base ML Prediction */}
                <div className="text-center mb-4">
                  <p className="text-sm text-gray-600">Base ML Prediction:</p>
                  <p className="text-xl font-bold text-agro-green-700">
                    {result.base_crop}
                  </p>
                </div>

                {/* Multiple Crop Cards */}
                {result.recommendations.map((crop, index) => (
                  <div key={index} className="bg-white p-4 rounded-lg shadow">
                    <h3 className="text-lg font-bold text-green-700">
                      🌾 {crop.crop}
                    </h3>

                    <p className="text-sm">💰 Total Cost: ₹{crop.total_cost}</p>
                    <p className="text-sm">📈 Expected Profit: ₹{crop.expected_profit}</p>
                    <p className="text-sm">✅ Net Profit: ₹{crop.net_profit}</p>
                    <p className="text-sm">💧 Water Need: {crop.water_need}</p>
                  </div>
                ))}

                {/* Cultivation Report Button */}
                <div className="mt-6 border-t pt-4 border-agro-green-200">
                  <button
                    onClick={handleGetCropPlan}
                    className="w-full bg-agro-green-600 hover:bg-agro-green-700 text-white font-bold py-3 rounded-lg shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    📝 Expand AI Cultivation Guide ↗
                  </button>
                </div>

              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-4xl mb-4 text-gray-400">📊</div>
                <p className="text-gray-500">
                  Enter your soil and climate data to get crop recommendations.
                </p>
              </div>
            )}

          </div>
        </div>

      </div>
      {/* 🔥 Chatbot Button */}
      {/* 🔥 Floating Chatbot Icon */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          onClick={() =>
            navigate("/chat", {
              state: {
                soil_type: formData.soil_type,
                budget: formData.budget,
                water_availability: formData.water,
                ml_crop: result
              }
            })
          }
          className="bg-green-600 hover:bg-green-700 text-white p-5 rounded-full shadow-xl transition-all duration-300 hover:scale-110"
        >
          🤖
        </button>
      </div>
    </div>
  )
}

export default Dashboard