const mongoose = require('mongoose');

const SensorDataSchema = new mongoose.Schema({
    location: {
        type: String,
        required: true,
        index: true
    },
    aqi: {
        type: Number,
        required: true
    },
    pollen: {
        type: Number,
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now,
        expires: '7d' // Automatically delete records older than 7 days for cleanup
    }
});

const SensorDataModel = mongoose.model("SensorData", SensorDataSchema);
module.exports = SensorDataModel;