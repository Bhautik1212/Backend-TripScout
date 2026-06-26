require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const SearchHistory = require('./models/SearchHistory');

const app = express();
let dbConnected = false;
const historyFilePath = path.join(__dirname, 'history.json');

function ensureHistoryFile() {
  if (!fs.existsSync(historyFilePath)) {
    fs.writeFileSync(historyFilePath, JSON.stringify([]), 'utf8');
  }
}

function loadFallbackHistory() {
  ensureHistoryFile();
  try {
    return JSON.parse(fs.readFileSync(historyFilePath, 'utf8') || '[]');
  } catch (err) {
    console.warn('Failed to load fallback history:', err.message);
    return [];
  }
}

function saveFallbackHistory(history) {
  try {
    fs.writeFileSync(historyFilePath, JSON.stringify(history, null, 2), 'utf8');
  } catch (err) {
    console.warn('Failed to save fallback history:', err.message);
  }
}

function recordFallbackHistory(city) {
  const normalizedCity = String(city || '').toLowerCase().trim();
  if (!normalizedCity) return;
  const history = loadFallbackHistory();
  history.unshift({ city: normalizedCity, searchedAt: new Date().toISOString() });
  saveFallbackHistory(history.slice(0, 100));
}

function formatFallbackHistory() {
  const history = loadFallbackHistory();
  const seen = new Set();
  const unique = [];

  for (const item of history) {
    if (!item || !item.city) continue;
    const city = item.city;
    if (!seen.has(city)) {
      seen.add(city);
      unique.push(city);
      if (unique.length >= 5) break;
    }
  }

  return unique;
}

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection Handling
async function startDatabase() {
  const mongodbUri = process.env.MONGODB_URI;

  if (mongodbUri) {
    try {
      await mongoose.connect(mongodbUri);
      dbConnected = true;
      console.log('Connected to MongoDB successfully.');
      return;
    } catch (err) {
      console.warn('Failed to connect to local MongoDB:', err.message);
    }
  }

  console.warn('Local MongoDB is not available. Search history will remain disabled until your MongoDB service is started.');
}

startDatabase().catch(err => {
  console.error('Database startup failed:', err);
});

/**
 * 1. Secure Weather Proxy Endpoint
 * GET /api/destination?city=NAME
 */
app.get('/api/destination', async (req, res, next) => {
  const { city } = req.query;
  
  if (!city) {
    return res.status(400).json({ error: 'City name parameter is required' });
  }

  try {
    if (!process.env.WEATHER_API_KEY || process.env.WEATHER_API_KEY.includes('YOUR_ACTUAL')) {
      return res.status(500).json({ error: 'Weather API key is not configured or is using the placeholder value.' });
    }

    // Calls external OpenWeatherMap API securely using your private key from .env
    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${process.env.WEATHER_API_KEY}&units=metric`;
    const response = await axios.get(weatherUrl);

    // Record Search History into MongoDB or fallback file storage.
    if (dbConnected) {
      await SearchHistory.create({ city: city });
    } else {
      recordFallbackHistory(city);
    }

    // Send weather data back to client
    res.json(response.data);
  } catch (error) {
    next(error); // Forward errors to our centralized error handler
  }
});

/**
 * 2. History API Endpoint
 * GET /api/history
 */
app.get('/api/history', async (req, res, next) => {
  try {
    if (dbConnected) {
      const history = await SearchHistory.aggregate([
        { $sort: { searchedAt: -1 } },
        { $group: { _id: "$city", searchedAt: { $first: "$searchedAt" } } },
        { $sort: { searchedAt: -1 } },
        { $limit: 5 }
      ]);
      const cleanHistory = history.map(item => item._id);
      return res.json(cleanHistory);
    }

    const fallbackHistory = formatFallbackHistory();
    return res.json(fallbackHistory);
  } catch (error) {
    next(error);
  }
});

// Centralized Graceful Error Handling Middleware
app.use((err, req, res, next) => {
  console.error('Server Error Stack:', err.stack);
  
  // Graceful handling for invalid city searches (API 404 response)
  if (err.response && err.response.status === 404) {
    return res.status(404).json({ error: 'City not found. Please check your spelling.' });
  }
  
  // Fallback for general database errors or service downtime
  res.status(500).json({ error: 'An internal server error occurred.' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running smoothly on port ${PORT}`));