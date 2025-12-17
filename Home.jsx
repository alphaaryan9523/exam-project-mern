import 'bootstrap/dist/css/bootstrap.min.css';
import React, { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import io from "socket.io-client";
import Chart from 'react-apexcharts';
import axios from 'axios'; // Added axios for initial fetch
import { 
    Wind, 
    ThermometerHalf, 
    DropletFill, 
    Gear, 
    ClockHistory, 
    BoxArrowRight, 
    GeoAltFill,
    BellFill
} from 'react-bootstrap-icons';

const socket = io('http://localhost:3001');

const Home = () => {
    const [currentData, setCurrentData] = useState({ 
        aqi: 0, 
        pollen: 0, 
        windSpeed: 0, 
        windDirection: 'N/A',
        temperature: 0
    });
    const [alert, setAlert] = useState(null);
    const [location, setLocation] = useState('Fetching live data...');
    const navigate = useNavigate();

    const [historicalData, setHistoricalData] = useState({
        aqiHistory: [],
        timeLabels: []
    });

    const getToken = useCallback(() => localStorage.getItem('token'), []);

    // 1. Initial Data Fetch (Fixes the "Empty" issue)
    useEffect(() => {
        const token = getToken();
        if (!token) { navigate('/login'); return; }

        axios.get('http://localhost:3001/home', {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then(res => {
            if (res.data.length > 0) {
                const latest = res.data[0];
                setCurrentData(latest);
                setLocation(latest.location);
                setHistoricalData({
                    aqiHistory: res.data.map(d => d.aqi).reverse(),
                    timeLabels: res.data.map(d => new Date(d.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })).reverse()
                });
            }
        })
        .catch(err => console.error("Initial fetch failed:", err));
    }, [navigate, getToken]);

    // 2. Socket.io Real-time Updates
    useEffect(() => {
        const token = getToken();
        socket.emit('registerUser', { token });

        socket.on('currentData', (data) => {
            setCurrentData(data);
            setLocation(data.location);
            setHistoricalData(prev => ({
                ...prev,
                aqiHistory: [...prev.aqiHistory.slice(-9), data.aqi]
            }));
        });

        socket.on('healthAlert', (alert) => {
            setAlert(alert.message);
            setTimeout(() => setAlert(null), 8000);
        });

        return () => {
            socket.off('currentData');
            socket.off('healthAlert');
        };
    }, [getToken]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    const aqiChartOptions = {
        chart: { 
            id: 'aqi-chart', 
            toolbar: { show: false }, 
            background: 'transparent',
            sparkline: { enabled: false }
        },
        theme: { mode: 'dark' },
        colors: ['#00d5ff'],
        stroke: { curve: 'smooth', width: 3 },
        grid: { borderColor: '#333', strokeDashArray: 4 },
        xaxis: { 
            categories: historicalData.timeLabels,
            labels: { style: { colors: '#888' } }
        },
        yaxis: { labels: { style: { colors: '#888' } } },
        fill: { 
            type: 'gradient', 
            gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0.1 } 
        }
    };

    return (
        <div className="min-vh-100 py-4" style={{ backgroundColor: '#0f172a', color: '#e2e8f0' }}>
            <div className="container">
                {/* Header Section */}
                <div className="d-flex justify-content-between align-items-center mb-5">
                    <div>
                        <h1 className="fw-bold mb-0 text-white" style={{ letterSpacing: '-1px' }}>
                            Air<span style={{ color: '#00d5ff' }}>Watch</span>
                        </h1>
                        <p className="text-muted"><GeoAltFill className="me-2 text-info"/>{location}</p>
                    </div>
                    <button onClick={handleLogout} className="btn btn-outline-danger btn-sm rounded-pill px-4">
                        <BoxArrowRight className="me-2"/>Logout
                    </button>
                </div>

                {alert && (
                    <div className="alert alert-danger border-0 shadow-lg mb-4 animate__animated animate__pulse animate__infinite" style={{ backgroundColor: '#450a0a', color: '#fca5a5' }}>
                        <BellFill className="me-2"/><strong>ALERT:</strong> {alert}
                    </div>
                )}

                <div className="row g-4">
                    {/* AQI Status Card */}
                    <div className="col-md-4">
                        <div className="card border-0 shadow-lg h-100 text-white" style={{ backgroundColor: '#1e293b', borderRadius: '20px', border: '1px solid #334155' }}>
                            <div className="card-body text-center p-5">
                                <h6 className="text-uppercase fw-bold text-muted mb-4 small">Air Quality Index</h6>
                                <div className={`display-1 fw-bold mb-3 ${currentData.aqi > 100 ? 'text-danger' : 'text-info'}`}>
                                    {currentData.aqi}
                                </div>
                                <span className="badge px-4 py-2" style={{ backgroundColor: currentData.aqi > 100 ? '#ef4444' : '#0ea5e9' }}>
                                    {currentData.aqi > 100 ? 'Poor' : 'Healthy'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="col-md-8">
                        <div className="row g-3">
                            {[
                                { label: 'Temp', val: `${currentData.temperature}°C`, icon: <ThermometerHalf/>, color: '#38bdf8' },
                                { label: 'Pollen', val: currentData.pollen, icon: <DropletFill/>, color: '#fbbf24' },
                                { label: 'Wind', val: `${currentData.windSpeed} km/h`, icon: <Wind/>, color: '#818cf8' }
                            ].map((stat, i) => (
                                <div key={i} className="col-md-4">
                                    <div className="card border-0 p-2" style={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '15px' }}>
                                        <div className="card-body d-flex align-items-center">
                                            <div className="p-3 rounded-3 me-3" style={{ backgroundColor: `${stat.color}20`, color: stat.color }}>
                                                {stat.icon}
                                            </div>
                                            <div>
                                                <small className="text-muted d-block uppercase small fw-bold">{stat.label}</small>
                                                <span className="fw-bold fs-5 text-white">{stat.val}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Chart Area */}
                        <div className="card border-0 shadow-lg mt-4" style={{ backgroundColor: '#1e293b', borderRadius: '20px', border: '1px solid #334155' }}>
                            <div className="card-body p-4">
                                <h6 className="fw-bold mb-4 text-white">AQI Trend (Live)</h6>
                                <Chart options={aqiChartOptions} series={[{ name: 'AQI', data: historicalData.aqiHistory }]} type="area" height={250} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="mt-5 d-flex justify-content-center gap-3">
                    <Link to="/config" className="btn btn-dark rounded-pill px-4 py-2 border-secondary">
                        <Gear className="me-2"/>Settings
                    </Link>
                    <Link to="/history" className="btn btn-info rounded-pill px-4 py-2 fw-bold text-dark">
                        <ClockHistory className="me-2"/>History
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default Home;