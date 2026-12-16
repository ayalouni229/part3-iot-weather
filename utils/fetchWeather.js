const axios = require("axios");

// Algiers coordinates (matches the Open-Meteo example in the assignment)
const LATITUDE = 36.75;
const LONGITUDE = 3.06;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function requestWithRetry(url, params, retries = 3) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await axios.get(url, { params, timeout: 10000 });
      return response;
    } catch (err) {
      const isRateLimited = err.response && err.response.status === 429;
      if (!isRateLimited || attempt === retries) throw err;
      console.log(`Open-Meteo rate limit, retry ${attempt} in 10 seconds...`);
      await sleep(10000);
    }
  }
}

async function fetchWeather() {
  const url = "https://api.open-meteo.com/v1/forecast";
  const response = await requestWithRetry(url, {
    latitude: LATITUDE,
    longitude: LONGITUDE,
    current_weather: true,
    hourly: "relativehumidity_2m",
  });

 const axios = require("axios");

// Algiers coordinates (matches the Open-Meteo example in the assignment)
const LATITUDE = 36.75;
const LONGITUDE = 3.06;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Waits longer between attempts: 15s, then 30s, then 60s
async function requestWithRetry(url, params) {
  const waits = [15000, 30000, 60000];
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

async function fetchWeather() {
  const url = "https://api.open-meteo.com/v1/forecast";
  const response = await requestWithRetry(url, {
    latitude: LATITUDE,
    longitude: LONGITUDE,
    current_weather: true,
    hourly: "relativehumidity_2m",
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