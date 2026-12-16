const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const readingRoutes = require("./routes/readingRoutes");
const Reading = require("./models/Reading");
const fetchWeather = require("./utils/fetchWeather");

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/api", readingRoutes);

// Used both by the hourly timer and the startup pass
async function fetchAndStore() {
  try {
    const data = await fetchWeather();
    await Reading.create(data);
    console.log(`Stored reading: ${data.temperature}°C, ${data.humidity}%`);
  } catch (err) {
    console.error("Automatic fetch failed:", err.message);
  }
}

async function start() {
  if (!MONGO_URI) {
    console.error("MONGO_URI environment variable is not set");
    process.exit(1);
  }
  await mongoose.connect(MONGO_URI, { dbName: "WeatherDB" });
  console.log("Connected to MongoDB (WeatherDB)");

  // IoT simulation: collect a reading every hour
  setInterval(fetchAndStore, 60 * 60 * 1000);

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

start();