import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Config = () => {
  const [location, setLocation] = useState('');
  const [aqiThreshold, setAqiThreshold] = useState(100);
  const [pollenThreshold, setPollenThreshold] = useState(50);
  const navigate = useNavigate();

  const getToken = () => localStorage.getItem('token');

  // Fetch initial preferences on load
  useEffect(() => {
    const token = getToken();
    if (!token) {
      navigate('/login');
      return;
    }

    axios.get('http://localhost:3001/preferences', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => {
      setLocation(res.data.location);
      setAqiThreshold(res.data.aqiThreshold);
      setPollenThreshold(res.data.pollenThreshold);
    })
    .catch(err => console.error("Error fetching preferences:", err));
  }, [navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const token = getToken();

    axios.post('http://localhost:3001/preferences', { location, aqiThreshold, pollenThreshold }, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => {
      alert(res.data.message);
      navigate('/home'); // Go back to dashboard
    })
    .catch(err => {
      alert("Failed to save preferences.");
      console.error(err);
    });
  };

  return (
    <div className="d-flex justify-content-center align-items-center text-center vh-100" style={{ backgroundImage: "linear-gradient(#00d5ff,#0095ff,rgba(93,0,255,.555))" }}>
      <div className="bg-white p-4 rounded shadow" style={{ width: '40%' }}>
        <h2 className='mb-4 text-primary'>Alert Configuration</h2>
        <form onSubmit={handleSubmit}>
          
          <div className="mb-3 text-start">
            <label className="form-label">Location for Alerts:</label>
            <input 
              type="text" 
              className="form-control" 
              value={location} 
              onChange={(e) => setLocation(e.target.value)} 
              required
            />
            <small className="form-text text-muted">Must match a location in the database (e.g., Default City).</small>
          </div>

          <div className="mb-3 text-start">
            <label className="form-label">Personal AQI Danger Threshold (e.g., 100):</label>
            <input 
              type="number" 
              className="form-control" 
              value={aqiThreshold} 
              onChange={(e) => setAqiThreshold(Number(e.target.value))} 
              required
            />
          </div>

          <div className="mb-3 text-start">
            <label className="form-label">Personal Pollen Danger Threshold (Grains/m³):</label>
            <input 
              type="number" 
              className="form-control" 
              value={pollenThreshold} 
              onChange={(e) => setPollenThreshold(Number(e.target.value))} 
              required
            />
          </div>

          <button type="submit" className="btn btn-primary me-2">Save Configuration</button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/home')}>Cancel</button>
        </form>
      </div>
    </div>
  );
}

export default Config;