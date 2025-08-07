import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, Eye, EyeOff, Phone } from 'lucide-react';

const LoginPage = () => {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [formData, setFormData] = useState({
    identifier: '', // email or phone
    password: '',
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [identifierType, setIdentifierType] = useState('email'); // 'email' or 'phone'

  const from = location.state?.from?.pathname || '/';

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }

    // Auto-detect if input is email or phone
    if (name === 'identifier') {
      if (value.includes('@')) {
        setIdentifierType('email');
      } else if (/^[0-9]+$/.test(value)) {
        setIdentifierType('phone');
      }
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.identifier.trim()) {
      newErrors.identifier = 'Email or phone number is required';
    } else {
      // Validate email or phone format
      if (formData.identifier.includes('@')) {
        if (!/\S+@\S+\.\S+/.test(formData.identifier)) {
          newErrors.identifier = 'Please enter a valid email address';
        }
      } else {
        if (!/^[0-9]{10}$/.test(formData.identifier.trim())) {
          newErrors.identifier = 'Please enter a valid 10-digit phone number';
        }
      }
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const loginData = {
      identifier: formData.identifier.trim(),
      password: formData.password,
    };

    const result = await login(loginData);
    
    if (result.success) {
      navigate(from, { replace: true });
    }
  };

  return (
    <div className="login-page">
      <div className="container">
        <div className="login-container">
          <div className="login-header">
            <h1>Welcome Back</h1>
            <p>Sign in to your WorkerConnect account</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="identifier">Email or Phone Number</label>
              <div className="input-group">
                {identifierType === 'email' ? (
                  <Mail size={20} />
                ) : (
                  <Phone size={20} />
                )}
                <input
                  type="text"
                  id="identifier"
                  name="identifier"
                  value={formData.identifier}
                  onChange={handleInputChange}
                  placeholder="Enter your email or phone number"
                  className={errors.identifier ? 'error' : ''}
                  autoComplete="username"
                />
              </div>
              {errors.identifier && (
                <span className="error-message">{errors.identifier}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="input-group">
                <Lock size={20} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Enter your password"
                  className={errors.password ? 'error' : ''}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="password-toggle"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {errors.password && (
                <span className="error-message">{errors.password}</span>
              )}
            </div>

            <div className="form-options">
              <Link to="/forgot-password" className="forgot-password-link">
                Forgot your password?
              </Link>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary btn-large"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </div>
          </form>

          <div className="login-divider">
            <span>or</span>
          </div>

          <div className="auth-alternatives">
            <p className="auth-switch">
              Don't have an account?{' '}
              <Link to="/register" className="auth-link">
                Create one now
              </Link>
            </p>
          </div>

          {/* Quick Login Options for Demo */}
          <div className="demo-section">
            <h4>Quick Demo Login</h4>
            <div className="demo-buttons">
              <button
                type="button"
                onClick={() => setFormData({
                  identifier: 'worker@demo.com',
                  password: 'demo123'
                })}
                className="btn btn-outline btn-small"
              >
                Login as Worker
              </button>
              <button
                type="button"
                onClick={() => setFormData({
                  identifier: 'owner@demo.com',
                  password: 'demo123'
                })}
                className="btn btn-outline btn-small"
              >
                Login as Owner
              </button>
              <button
                type="button"
                onClick={() => setFormData({
                  identifier: 'admin@demo.com',
                  password: 'demo123'
                })}
                className="btn btn-outline btn-small"
              >
                Login as Admin
              </button>
            </div>
          </div>

          {/* Features */}
          <div className="login-features">
            <div className="feature-item">
              <div className="feature-icon">🔒</div>
              <div className="feature-text">
                <h4>Secure Login</h4>
                <p>Your account is protected with advanced security</p>
              </div>
            </div>
            <div className="feature-item">
              <div className="feature-icon">🚀</div>
              <div className="feature-text">
                <h4>Quick Access</h4>
                <p>Get instant access to thousands of workers</p>
              </div>
            </div>
            <div className="feature-item">
              <div className="feature-icon">📱</div>
              <div className="feature-text">
                <h4>Multi-device</h4>
                <p>Access your account from any device</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;