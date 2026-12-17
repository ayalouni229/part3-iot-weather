const axios = require("axios");

// Algiers coordinates
const LATITUDE = 36.75;
const LONGITUDE = 3.06;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Source principale : Open-Meteo, avec deux nouvelles tentatives espacées
async function requestWithRetry(url, params) {
  const waits = [10000, 20000];
  for (let attempt = 0; attempt <= waits.length; attempt++) {
    try {
      return await axios.get(url, { params, timeout: 10000 });
    } catch (err) {
      const isRateLimited = err.response && err.response.status === 429;
      if (!isRateLimited || attempt === waits.length) throw err;
      console.log(`Open-Meteo rate limit, retry ${attempt + 1} in ${waits[attempt] / 1000}s...`);
      await sleep(waits[attempt]);
    }
  }
}

async function fetchFromOpenMeteo() {
  const response = await requestWithRetry("https://api.open-meteo.com/v1/forecast", {
    latitude: LATITUDE,
    longitude: LONGITUDE,
    current_weather: true,
    hourly: "relativehumidity_2m",
  });

  const data = response.data;
  const current = data.current_weather;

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

// Secours : MET Norway (exige un User-Agent identifiant l'application)
async function fetchFromMetNorway() {
  const response = await axios.get("https://api.met.no/weatherapi/locationforecast/2.0/compact", {
    params: { lat: LATITUDE, lon: LONGITUDE },
    headers: { "User-Agent": "part3-iot-weather/1.0 github.com/ayalouni229/part3-iot-weather" },
    timeout: 10000,
  });

  const first = response.data.properties.timeseries[0];
  const details = first.data.instant.details;

  return {
    temperature: details.air_temperature,
    humidity: details.relative_humidity,
    timestamp: new Date(first.time),
  };
}

async function fetchWeather() {
  try {
    return await fetchFromOpenMeteo();
  } catch (err) {
    console.log(`Open-Meteo failed (${err.message}), using MET Norway fallback`);
    return await fetchFromMetNorway();
  }
}

module.exports = fetchWeather;