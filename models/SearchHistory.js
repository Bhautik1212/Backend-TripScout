const mongoose = require('mongoose');

const searchHistorySchema = new mongoose.Schema({
  city: { 
    type: String, 
    required: true, 
    lowercase: true, // Stores everything in lowercase to make grouping unique cities easier later
    trim: true       // Automatically removes any accidental spaces
  },
  searchedAt: { 
    type: Date, 
    default: Date.now // Automatically logs the exact time of the search
  }
});

module.exports = mongoose.model('SearchHistory', searchHistorySchema);