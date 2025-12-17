import 'bootstrap/dist/css/bootstrap.min.css';
import { useState } from 'react';
import { Link, useNavigate } from "react-router-dom";
import axios from 'axios';
import { Eye, EyeSlash, CheckCircle, BoxArrowInRight, Envelope, Lock } from 'react-bootstrap-icons';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (event) => {
        event.preventDefault();
        setIsLoading(true);
        
        try {
            const result = await axios.post('http://localhost:3001/login', { email, password });
            if (result.data.message === "Success") {
                localStorage.setItem('token', result.data.token);
                navigate('/home');
            } else {
                alert(result.data.message || 'Login failed!');
            }
        } catch (err) {
            console.error("Login request failed:", err);
            alert(err.response?.data?.message || 'Server error. Please try again later.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center" 
             style={{
                 background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                 padding: '20px'
             }}>
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-lg-8 col-xl-6">
                        <div className="card shadow-lg border-0 rounded-3 overflow-hidden">
                            <div className="row g-0">
                                
                                {/* Left Side - Branding (Matching Register.jsx) */}
                                <div className="col-md-5 d-none d-md-block bg-primary text-white p-5">
                                    <div className="h-100 d-flex flex-column justify-content-center text-center">
                                        <div className="mb-4">
                                            <div className="display-1 mb-3">
                                                <i className="bi bi-wind"></i>
                                            </div>
                                            <h1 className="h2 fw-bold">AirWatch</h1>
                                            <p className="lead">Hyper-local Air Quality Monitoring</p>
                                        </div>
                                        <div className="mt-4 text-start">
                                            <ul className="list-unstyled">
                                                <li className="mb-3">
                                                    <CheckCircle className="me-2 text-info" />
                                                    Real-time Sensor Data
                                                </li>
                                                <li className="mb-3">
                                                    <CheckCircle className="me-2 text-info" />
                                                    Health Threshold Alerts
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Side - Login Form */}
                                <div className="col-md-7">
                                    <div className="p-4 p-md-5 bg-white">
                                        <div className="text-center mb-4">
                                            <h2 className="fw-bold text-primary">Welcome Back</h2>
                                            <p className="text-muted">Login to access your dashboard</p>
                                        </div>

                                        <form onSubmit={handleSubmit}>
                                            {/* Email Field */}
                                            <div className="mb-4">
                                                <label className="form-label fw-semibold">Email Address</label>
                                                <div className="input-group">
                                                    <span className="input-group-text bg-light border-end-0">
                                                        <Envelope className="text-muted" />
                                                    </span>
                                                    <input 
                                                        type="email" 
                                                        className="form-control bg-light border-start-0"
                                                        placeholder="name@example.com"
                                                        value={email}
                                                        onChange={(e) => setEmail(e.target.value)}
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            {/* Password Field */}
                                            <div className="mb-4">
                                                <label className="form-label fw-semibold">Password</label>
                                                <div className="input-group">
                                                    <span className="input-group-text bg-light border-end-0">
                                                        <Lock className="text-muted" />
                                                    </span>
                                                    <input 
                                                        type={showPassword ? "text" : "password"} 
                                                        className="form-control bg-light border-start-0 border-end-0"
                                                        placeholder="Enter password"
                                                        value={password}
                                                        onChange={(e) => setPassword(e.target.value)}
                                                        required
                                                    />
                                                    <button 
                                                        className="btn btn-light border-start-0 border" 
                                                        type="button"
                                                        onClick={() => setShowPassword(!showPassword)}
                                                    >
                                                        {showPassword ? <EyeSlash /> : <Eye />}
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Remember Me & Forgot Password */}
                                            <div className="d-flex justify-content-between align-items-center mb-4">
                                                <div className="form-check">
                                                    <input className="form-check-input" type="checkbox" id="remember" />
                                                    <label className="form-check-label small" htmlFor="remember">Remember me</label>
                                                </div>
                                                <a href="#" className="small text-decoration-none">Forgot Password?</a>
                                            </div>

                                            {/* Submit Button */}
                                            <button 
                                                type="submit" 
                                                className="btn btn-primary w-100 py-2 mb-4 d-flex align-items-center justify-content-center"
                                                disabled={isLoading}
                                            >
                                                {isLoading ? (
                                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                                ) : (
                                                    <BoxArrowInRight className="me-2" size={20} />
                                                )}
                                                {isLoading ? 'Authenticating...' : 'Sign In'}
                                            </button>

                                            {/* Register Link */}
                                            <div className="text-center">
                                                <p className="text-muted small mb-0">
                                                    Don't have an account? {' '}
                                                    <Link to="/register" className="text-primary fw-bold text-decoration-none">
                                                        Create Account
                                                    </Link>
                                                </p>
                                            </div>
                                        </form>
                                    </div>
                                </div>

                            </div>
                        </div>
                        
                        {/* Footer Link */}
                        <div className="text-center mt-4">
                            <Link to="/" className="text-white-50 text-decoration-none small">
                                &larr; Back to Landing Page
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;