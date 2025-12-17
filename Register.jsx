import 'bootstrap/dist/css/bootstrap.min.css';
import { useState } from 'react';
import { Link, useNavigate } from "react-router-dom";
import axios from 'axios';
import { Eye, EyeSlash, CheckCircle, XCircle } from 'react-bootstrap-icons';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState(0);
    const navigate = useNavigate();

    const validateForm = () => {
        const newErrors = {};
        
        // Name validation
        if (!formData.name.trim()) {
            newErrors.name = 'Name is required';
        } else if (formData.name.length < 2) {
            newErrors.name = 'Name must be at least 2 characters';
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!formData.email) {
            newErrors.email = 'Email is required';
        } else if (!emailRegex.test(formData.email)) {
            newErrors.email = 'Please enter a valid email address';
        }

        // Password validation
        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 8) {
            newErrors.password = 'Password must be at least 8 characters';
        } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
            newErrors.password = 'Password must contain uppercase, lowercase, and numbers';
        }

        // Confirm password validation
        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const checkPasswordStrength = (password) => {
        let strength = 0;
        if (password.length >= 8) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/\d/.test(password)) strength++;
        if (/[^A-Za-z0-9]/.test(password)) strength++;
        setPasswordStrength(strength);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Clear error for this field
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }

        // Check password strength
        if (name === 'password') {
            checkPasswordStrength(value);
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        
        if (!validateForm()) {
            return;
        }

        setIsLoading(true);

        try {
            const response = await axios.post('http://localhost:3001/register', {
                name: formData.name,
                email: formData.email,
                password: formData.password
            });

            console.log(response);
            
            // Show success message with more details
            alert(`Registration Successful!\nWelcome ${formData.name}! Please log in to continue.`);
            navigate('/login');
        } catch (err) {
            console.error(err);
            const errorMessage = err.response?.data?.message || 
                                err.response?.data?.error || 
                                'Registration failed. Please try again.';
            
            if (err.response?.status === 409) {
                setErrors(prev => ({ ...prev, email: 'Email already exists' }));
                alert('This email is already registered. Please use a different email or login.');
            } else {
                alert(`Error: ${errorMessage}\nPlease check your connection and try again.`);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const getPasswordStrengthColor = () => {
        if (passwordStrength <= 2) return 'danger';
        if (passwordStrength <= 3) return 'warning';
        return 'success';
    };

    const getPasswordStrengthText = () => {
        if (passwordStrength <= 2) return 'Weak';
        if (passwordStrength <= 3) return 'Medium';
        return 'Strong';
    };

    const passwordRequirements = [
        { label: 'At least 8 characters', met: formData.password.length >= 8 },
        { label: 'Contains uppercase letter', met: /[A-Z]/.test(formData.password) },
        { label: 'Contains lowercase letter', met: /[a-z]/.test(formData.password) },
        { label: 'Contains number', met: /\d/.test(formData.password) },
    ];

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
                                {/* Left Side - Branding/Info */}
                                <div className="col-md-5 d-none d-md-block bg-primary text-white p-5">
                                    <div className="h-100 d-flex flex-column justify-content-center">
                                        <div className="text-center mb-4">
                                            <div className="display-1 mb-3">
                                                <i className="bi bi-airplane-engines"></i>
                                            </div>
                                            <h1 className="h2 fw-bold">AirWatch</h1>
                                            <p className="lead">Your flight tracking companion</p>
                                        </div>
                                        <div className="mt-4">
                                            <h5 className="mb-3">Why join AirWatch?</h5>
                                            <ul className="list-unstyled">
                                                <li className="mb-2">
                                                    <CheckCircle className="me-2" />
                                                    Real-time flight tracking
                                                </li>
                                                <li className="mb-2">
                                                    <CheckCircle className="me-2" />
                                                    Personalized alerts
                                                </li>
                                                <li className="mb-2">
                                                    <CheckCircle className="me-2" />
                                                    Historical data access
                                                </li>
                                                <li>
                                                    <CheckCircle className="me-2" />
                                                    Multi-device sync
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Side - Registration Form */}
                                <div className="col-md-7">
                                    <div className="p-4 p-md-5">
                                        <div className="text-center mb-4">
                                            <h2 className="fw-bold text-primary">Create Account</h2>
                                            <p className="text-muted">Join AirWatch today</p>
                                        </div>

                                        <form onSubmit={handleSubmit}>
                                            {/* Name Field */}
                                            <div className="mb-3">
                                                <label htmlFor="name" className="form-label fw-semibold">
                                                    Full Name <span className="text-danger">*</span>
                                                </label>
                                                <div className="input-group">
                                                    <span className="input-group-text">
                                                        <i className="bi bi-person"></i>
                                                    </span>
                                                    <input
                                                        type="text"
                                                        className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                                                        id="name"
                                                        name="name"
                                                        placeholder="Enter your full name"
                                                        value={formData.name}
                                                        onChange={handleChange}
                                                        disabled={isLoading}
                                                    />
                                                </div>
                                                {errors.name && (
                                                    <div className="invalid-feedback d-block">
                                                        {errors.name}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Email Field */}
                                            <div className="mb-3">
                                                <label htmlFor="email" className="form-label fw-semibold">
                                                    Email Address <span className="text-danger">*</span>
                                                </label>
                                                <div className="input-group">
                                                    <span className="input-group-text">
                                                        <i className="bi bi-envelope"></i>
                                                    </span>
                                                    <input
                                                        type="email"
                                                        className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                                                        id="email"
                                                        name="email"
                                                        placeholder="you@example.com"
                                                        value={formData.email}
                                                        onChange={handleChange}
                                                        disabled={isLoading}
                                                    />
                                                </div>
                                                {errors.email && (
                                                    <div className="invalid-feedback d-block">
                                                        {errors.email}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Password Field */}
                                            <div className="mb-3">
                                                <label htmlFor="password" className="form-label fw-semibold">
                                                    Password <span className="text-danger">*</span>
                                                </label>
                                                <div className="input-group">
                                                    <span className="input-group-text">
                                                        <i className="bi bi-lock"></i>
                                                    </span>
                                                    <input
                                                        type={showPassword ? "text" : "password"}
                                                        className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                                                        id="password"
                                                        name="password"
                                                        placeholder="Create a strong password"
                                                        value={formData.password}
                                                        onChange={handleChange}
                                                        disabled={isLoading}
                                                    />
                                                    <button
                                                        type="button"
                                                        className="btn btn-outline-secondary"
                                                        onClick={() => setShowPassword(!showPassword)}
                                                        disabled={isLoading}
                                                    >
                                                        {showPassword ? <EyeSlash /> : <Eye />}
                                                    </button>
                                                </div>
                                                
                                                {/* Password Strength Indicator */}
                                                {formData.password && (
                                                    <div className="mt-2">
                                                        <div className="d-flex justify-content-between align-items-center mb-1">
                                                            <small>Password Strength:</small>
                                                            <small className={`text-${getPasswordStrengthColor()} fw-bold`}>
                                                                {getPasswordStrengthText()}
                                                            </small>
                                                        </div>
                                                        <div className="progress" style={{ height: '5px' }}>
                                                            <div 
                                                                className={`progress-bar bg-${getPasswordStrengthColor()}`}
                                                                role="progressbar"
                                                                style={{ width: `${(passwordStrength / 5) * 100}%` }}
                                                            ></div>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Password Requirements */}
                                                <div className="mt-3">
                                                    <small className="text-muted d-block mb-2">Password must contain:</small>
                                                    {passwordRequirements.map((req, index) => (
                                                        <div key={index} className="d-flex align-items-center mb-1">
                                                            {req.met ? (
                                                                <CheckCircle className="text-success me-2" size={14} />
                                                            ) : (
                                                                <XCircle className="text-danger me-2" size={14} />
                                                            )}
                                                            <small className={req.met ? 'text-success' : 'text-muted'}>
                                                                {req.label}
                                                            </small>
                                                        </div>
                                                    ))}
                                                </div>

                                                {errors.password && (
                                                    <div className="invalid-feedback d-block">
                                                        {errors.password}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Confirm Password Field */}
                                            <div className="mb-4">
                                                <label htmlFor="confirmPassword" className="form-label fw-semibold">
                                                    Confirm Password <span className="text-danger">*</span>
                                                </label>
                                                <div className="input-group">
                                                    <span className="input-group-text">
                                                        <i className="bi bi-lock-fill"></i>
                                                    </span>
                                                    <input
                                                        type={showConfirmPassword ? "text" : "password"}
                                                        className={`form-control ${errors.confirmPassword ? 'is-invalid' : ''}`}
                                                        id="confirmPassword"
                                                        name="confirmPassword"
                                                        placeholder="Confirm your password"
                                                        value={formData.confirmPassword}
                                                        onChange={handleChange}
                                                        disabled={isLoading}
                                                    />
                                                    <button
                                                        type="button"
                                                        className="btn btn-outline-secondary"
                                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                        disabled={isLoading}
                                                    >
                                                        {showConfirmPassword ? <EyeSlash /> : <Eye />}
                                                    </button>
                                                </div>
                                                {errors.confirmPassword && (
                                                    <div className="invalid-feedback d-block">
                                                        {errors.confirmPassword}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Terms and Conditions */}
                                            <div className="form-check mb-4">
                                                <input
                                                    className="form-check-input"
                                                    type="checkbox"
                                                    id="terms"
                                                    required
                                                />
                                                <label className="form-check-label small" htmlFor="terms">
                                                    I agree to the <a href="#" className="text-decoration-none">Terms of Service</a> and <a href="#" className="text-decoration-none">Privacy Policy</a>
                                                </label>
                                            </div>

                                            {/* Submit Button */}
                                            <button 
                                                type="submit" 
                                                className="btn btn-primary w-100 py-2 mb-3"
                                                disabled={isLoading}
                                            >
                                                {isLoading ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                        Creating Account...
                                                    </>
                                                ) : (
                                                    'Create Account'
                                                )}
                                            </button>

                                            {/* Login Link */}
                                            <div className="text-center">
                                                <p className="mb-0">
                                                    Already have an account?{' '}
                                                    <Link 
                                                        to="/login" 
                                                        className="text-decoration-none fw-semibold"
                                                        onClick={(e) => isLoading && e.preventDefault()}
                                                    >
                                                        Sign In
                                                    </Link>
                                                </p>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Back to Home Link */}
                        <div className="text-center mt-3">
                            <Link to="/" className="text-white text-decoration-none">
                                <i className="bi bi-arrow-left me-2"></i>
                                Back to Home
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Register;