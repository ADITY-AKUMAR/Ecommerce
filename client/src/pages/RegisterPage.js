import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLocation } from '../context/LocationContext';
import { 
  User, 
  Mail, 
  Phone, 
  Lock, 
  MapPin, 
  IndianRupee,
  Eye,
  EyeOff,
  UserCheck,
  Home,
  Shield
} from 'lucide-react';
import toast from 'react-hot-toast';

const RegisterPage = () => {
  const { register, loading } = useAuth();
  const { location, getCurrentLocation } = useLocation();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    userType: 'owner',
    address: '',
    workerType: '',
    dailyCharge: '',
    latitude: '',
    longitude: '',
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [workerTypes, setWorkerTypes] = useState([]);

  // Load worker types
  useEffect(() => {
    const types = [
      { value: 'plumber', label: 'Plumber', icon: '🔧' },
      { value: 'electrician', label: 'Electrician', icon: '⚡' },
      { value: 'carpenter', label: 'Carpenter', icon: '🔨' },
      { value: 'painter', label: 'Painter', icon: '🎨' },
      { value: 'mason', label: 'Mason', icon: '🧱' },
      { value: 'cleaner', label: 'Cleaner', icon: '🧹' },
      { value: 'gardener', label: 'Gardener', icon: '🌱' },
      { value: 'mechanic', label: 'Mechanic', icon: '🔧' },
      { value: 'other', label: 'Other', icon: '👷' }
    ];
    setWorkerTypes(types);
  }, []);

  // Auto-fill location if available
  useEffect(() => {
    if (location.latitude && location.longitude) {
      setFormData(prev => ({
        ...prev,
        latitude: location.latitude.toString(),
        longitude: location.longitude.toString(),
        address: location.address || prev.address,
      }));
    }
  }, [location]);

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
  };

  const validateForm = () => {
    const newErrors = {};

    // Basic validations
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^[0-9]{10}$/.test(formData.phone)) {
      newErrors.phone = 'Phone number must be 10 digits';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }

    // Worker-specific validations
    if (formData.userType === 'worker') {
      if (!formData.workerType) {
        newErrors.workerType = 'Worker type is required';
      }

      if (!formData.dailyCharge) {
        newErrors.dailyCharge = 'Daily charge is required';
      } else if (isNaN(formData.dailyCharge) || parseFloat(formData.dailyCharge) < 0) {
        newErrors.dailyCharge = 'Daily charge must be a valid positive number';
      }

      if (!formData.latitude || !formData.longitude) {
        newErrors.location = 'Location is required for workers';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const registrationData = {
      name: formData.name.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      password: formData.password,
      userType: formData.userType,
      address: formData.address.trim(),
    };

    // Add worker-specific data
    if (formData.userType === 'worker') {
      registrationData.workerType = formData.workerType;
      registrationData.dailyCharge = parseFloat(formData.dailyCharge);
      registrationData.latitude = parseFloat(formData.latitude);
      registrationData.longitude = parseFloat(formData.longitude);
    }

    const result = await register(registrationData);
    
    if (result.success) {
      navigate('/');
    }
  };

  const handleGetLocation = () => {
    getCurrentLocation();
  };

  const userTypeOptions = [
    { 
      value: 'owner', 
      label: 'Property Owner', 
      icon: <Home size={20} />,
      description: 'I need to hire workers for my property'
    },
    { 
      value: 'worker', 
      label: 'Worker/Labor', 
      icon: <UserCheck size={20} />,
      description: 'I want to offer my services'
    },
    { 
      value: 'admin', 
      label: 'Administrator', 
      icon: <Shield size={20} />,
      description: 'Platform administrator'
    },
  ];

  return (
    <div className="register-page">
      <div className="container">
        <div className="register-container">
          <div className="register-header">
            <h1>Create Your Account</h1>
            <p>Join WorkerConnect and start connecting with professionals</p>
          </div>

          <form onSubmit={handleSubmit} className="register-form">
            {/* User Type Selection */}
            <div className="form-section">
              <h3>I am a</h3>
              <div className="user-type-grid">
                {userTypeOptions.map(option => (
                  <label 
                    key={option.value}
                    className={`user-type-option ${formData.userType === option.value ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="userType"
                      value={option.value}
                      checked={formData.userType === option.value}
                      onChange={handleInputChange}
                    />
                    <div className="option-content">
                      <div className="option-icon">{option.icon}</div>
                      <div className="option-text">
                        <span className="option-label">{option.label}</span>
                        <span className="option-description">{option.description}</span>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Basic Information */}
            <div className="form-section">
              <h3>Basic Information</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="name">Full Name *</label>
                  <div className="input-group">
                    <User size={20} />
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Enter your full name"
                      className={errors.name ? 'error' : ''}
                    />
                  </div>
                  {errors.name && <span className="error-message">{errors.name}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email Address *</label>
                  <div className="input-group">
                    <Mail size={20} />
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="Enter your email"
                      className={errors.email ? 'error' : ''}
                    />
                  </div>
                  {errors.email && <span className="error-message">{errors.email}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="phone">Phone Number *</label>
                  <div className="input-group">
                    <Phone size={20} />
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="10-digit phone number"
                      className={errors.phone ? 'error' : ''}
                    />
                  </div>
                  {errors.phone && <span className="error-message">{errors.phone}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="address">Address *</label>
                  <div className="input-group">
                    <MapPin size={20} />
                    <input
                      type="text"
                      id="address"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="Enter your address"
                      className={errors.address ? 'error' : ''}
                    />
                  </div>
                  {errors.address && <span className="error-message">{errors.address}</span>}
                </div>
              </div>
            </div>

            {/* Worker-specific fields */}
            {formData.userType === 'worker' && (
              <div className="form-section">
                <h3>Worker Information</h3>
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="workerType">Type of Work *</label>
                    <select
                      id="workerType"
                      name="workerType"
                      value={formData.workerType}
                      onChange={handleInputChange}
                      className={errors.workerType ? 'error' : ''}
                    >
                      <option value="">Select your specialty</option>
                      {workerTypes.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.icon} {type.label}
                        </option>
                      ))}
                    </select>
                    {errors.workerType && <span className="error-message">{errors.workerType}</span>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="dailyCharge">Daily Charge (₹) *</label>
                    <div className="input-group">
                      <IndianRupee size={20} />
                      <input
                        type="number"
                        id="dailyCharge"
                        name="dailyCharge"
                        value={formData.dailyCharge}
                        onChange={handleInputChange}
                        placeholder="Enter your daily charge"
                        min="0"
                        className={errors.dailyCharge ? 'error' : ''}
                      />
                    </div>
                    {errors.dailyCharge && <span className="error-message">{errors.dailyCharge}</span>}
                  </div>
                </div>

                {/* Location */}
                <div className="location-section">
                  <label>Location *</label>
                  <div className="location-inputs">
                    <div className="form-group">
                      <input
                        type="number"
                        name="latitude"
                        value={formData.latitude}
                        onChange={handleInputChange}
                        placeholder="Latitude"
                        step="any"
                        className={errors.location ? 'error' : ''}
                      />
                    </div>
                    <div className="form-group">
                      <input
                        type="number"
                        name="longitude"
                        value={formData.longitude}
                        onChange={handleInputChange}
                        placeholder="Longitude"
                        step="any"
                        className={errors.location ? 'error' : ''}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleGetLocation}
                      className="btn btn-outline location-btn"
                    >
                      📍 Get Location
                    </button>
                  </div>
                  {errors.location && <span className="error-message">{errors.location}</span>}
                  {location.address && (
                    <p className="location-address">📍 {location.address}</p>
                  )}
                </div>
              </div>
            )}

            {/* Password */}
            <div className="form-section">
              <h3>Security</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="password">Password *</label>
                  <div className="input-group">
                    <Lock size={20} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="Create a strong password"
                      className={errors.password ? 'error' : ''}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="password-toggle"
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                  {errors.password && <span className="error-message">{errors.password}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="confirmPassword">Confirm Password *</label>
                  <div className="input-group">
                    <Lock size={20} />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      id="confirmPassword"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      placeholder="Confirm your password"
                      className={errors.confirmPassword ? 'error' : ''}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="password-toggle"
                    >
                      {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                  {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
                </div>
              </div>
            </div>

            {/* Submit */}
            <div className="form-actions">
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary btn-large"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </div>
          </form>

          <div className="register-footer">
            <p>
              Already have an account?{' '}
              <Link to="/login" className="auth-link">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;