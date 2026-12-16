const axios = require("axios");

// Algiers coordinates (matches the Open-Meteo example in the assignment)
const LATITUDE = 36.75;
const LONGITUDE = 3.06;

async function fetchWeather() {
  const url = "https://api.open-meteo.com/v1/forecast";
  const response = await axios.get(url, {
    params: {
      latitude: LATITUDE,
      longitude: LONGITUDE,
      current_weather: true,
      hourly: "relativehumidity_2m",
    },
    timeout: 10000,
  });

  const data = response.data;
  const current = data.current_weather;

  // Current humidity: take the hourly value whose time matches the current weather time
  let humidity = null;
  const hourlyTimes = data.hourly?.time || [];
  const hourlyHumidity = data.hourly?.relativehumidity_2m || [];
  const idx = hourlyTimes.indexOf(current.time.slice(0, 13) + ":00");
  if (idx !== -1) {
    humidity = hourlyHumidity[idx];
  } else if (hourlyHumidity.length > 0) {
    humidity = hourlyHumidity[0];
  }

  return {
    temperature: current.temperature,
    humidity,
    timestamp: new Date(current.time + ":00Z"),
  };
}

module.exports = fetchWeather;