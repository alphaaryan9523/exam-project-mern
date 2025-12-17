const mongoose = require('mongoose');

const UserPrefSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users', // Reference to your existing user collection
        required: true,
        unique: true
    },
    location: {
        type: String,
        required: true,
        default: 'Default City' // For location-based data filtering
    },
    aqiThreshold: {
        type: Number,
        required: true,
        default: 100 // User's personal AQI danger threshold
    },
    pollenThreshold: {
        type: Number,
        required: true,
        default: 50 // User's personal Pollen danger threshold
    },
});

const UserPrefModel = mongoose.model("UserPrefs", UserPrefSchema);
module.exports = UserPrefModel;