const express = require('express');
const http = require('http');
const socketio = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

// --- Import Mongoose Models (Ensure these exist) ---
const FormDataModel = require('./models/FormData');   
const UserPrefModel = require('./models/UserPref');   
const SensorDataModel = require('./models/SensorData'); 

const app = express();
const server = http.createServer(app);
const JWT_SECRET = "your_strong_airwatch_jwt_secret_key";
const PORT = 3001;

// Middleware
app.use(express.json());
const corsOptions = {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
    credentials: true
};
app.use(cors(corsOptions));

const io = socketio(server, { cors: corsOptions });

// MongoDB Connection
mongoose.connect('mongodb://127.0.0.1:27017/practice_mern_airwatch')
    .then(() => console.log("✅ MongoDB Connected"))
    .catch(err => console.error("❌ MongoDB Error:", err));

// Auth Middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && (authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader);
    if (!token) return res.status(401).json({ message: "Token Required" });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ message: "Invalid Token" });
        req.user = user;
        next();
    });
};

// Routes
app.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        await FormDataModel.create({ name, email, password });
        res.status(201).json({ message: "Registered" });
    } catch (err) { res.status(500).json({ message: "Failed" }); }
});

app.post('/login', async (req, res) => {
    const { email, password } = req.body;
    const user = await FormDataModel.findOne({ email });
    if (user && user.password === password) {
        const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: '1d' });
        return res.json({ message: "Success", token, userId: user._id });
    }
    res.status(401).json({ message: "Invalid Credentials" });
});

// GET Latest data for initial load
app.get('/home', authenticateToken, async (req, res) => {
    const data = await SensorDataModel.find().sort({ timestamp: -1 }).limit(10);
    res.json(data);
});

// Socket logic
io.on('connection', (socket) => {
    socket.on('registerUser', async (data) => {
        try {
            const user = jwt.verify(data.token, JWT_SECRET);
            socket.join(user.id);
            const prefs = await UserPrefModel.findOne({ userId: user.id });
            socket.userData = { 
                userId: user.id, 
                location: prefs?.location || 'Default City',
                aqiThreshold: prefs?.aqiThreshold || 100 
            };
        } catch (e) { socket.disconnect(); }
    });
});

// --- Simulation: 2 Second Intervals ---
setInterval(async () => {
    const locations = ['Default City', 'Metropolis', 'Suburbia'];
    const location = locations[Math.floor(Math.random() * locations.length)];
    
    const newReading = {
        location,
        aqi: Math.floor(Math.random() * 180) + 20,
        pollen: Math.floor(Math.random() * 100) + 5,
        windSpeed: (Math.random() * 20).toFixed(1),
        temperature: (Math.random() * 15 + 20).toFixed(1),
        timestamp: new Date()
    };

    try {
        await SensorDataModel.create(newReading);
        // Push to users in that location
        io.sockets.sockets.forEach(s => {
            if (s.userData && s.userData.location === location) {
                io.to(s.id).emit('currentData', newReading);
                if (newReading.aqi > s.userData.aqiThreshold) {
                    io.to(s.id).emit('healthAlert', { message: `AQI high: ${newReading.aqi}` });
                }
            }
        });
    } catch (err) { console.log(err); }
}, 2000);

server.listen(PORT, () => console.log(`Server on port ${PORT}`));