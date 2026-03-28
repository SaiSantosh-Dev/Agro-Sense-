export const getWeather = async (city) => {
  const response = await fetch(`http://127.0.0.1:5000/api/weather/${city}`);
  return await response.json();
};

export const getWeatherByCoords = async (lat, lon) => {
  const response = await fetch(`http://127.0.0.1:5000/api/weather?lat=${lat}&lon=${lon}`);
  return await response.json();
};

export const getWeatherAlerts = async (city) => {
  const response = await fetch(`http://127.0.0.1:5000/api/weather-alerts/${city}`);
  return await response.json();
};

export const getWeatherAlertsByCoords = async (lat, lon) => {
  const response = await fetch(`http://127.0.0.1:5000/api/weather-alerts?lat=${lat}&lon=${lon}`);
  return await response.json();
};

export const getPredictedSoilData = async (lat, lon) => {
  const response = await fetch(`http://127.0.0.1:5000/api/soil-estimate?lat=${lat}&lon=${lon}`);
  return await response.json();
};