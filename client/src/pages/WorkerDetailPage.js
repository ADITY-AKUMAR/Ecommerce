import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useLocation } from '../context/LocationContext';
import { useAuth } from '../context/AuthContext';
import { 
  ArrowLeft, 
  MapPin, 
  Star, 
  Phone, 
  Mail, 
  IndianRupee, 
  Clock, 
  Shield,
  User,
  Calendar,
  CheckCircle,
  MessageCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const WorkerDetailPage = () => {
  const { id } = useParams();
  const { location, calculateDistance } = useLocation();
  const { user } = useAuth();
  const [worker, setWorker] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchWorkerDetails();
  }, [id]);

  const fetchWorkerDetails = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/worker/${id}`);
      
      if (response.data.success) {
        setWorker(response.data.worker);
      } else {
        setError('Worker not found');
      }
    } catch (error) {
      console.error('Error fetching worker details:', error);
      setError('Failed to load worker details');
    } finally {
      setLoading(false);
    }
  };

  const handleContactClick = (type, value) => {
    if (type === 'phone') {
      window.open(`tel:${value}`, '_self');
    } else if (type === 'email') {
      window.open(`mailto:${value}`, '_self');
    }
  };

  const getWorkerTypeIcon = (type) => {
    const icons = {
      plumber: '🔧',
      electrician: '⚡',
      carpenter: '🔨',
      painter: '🎨',
      mason: '🧱',
      cleaner: '🧹',
      gardener: '🌱',
      mechanic: '🔧',
      other: '👷',
    };
    return icons[type] || '👷';
  };

  const getWorkerTypeLabel = (type) => {
    const labels = {
      plumber: 'Plumber',
      electrician: 'Electrician',
      carpenter: 'Carpenter',
      painter: 'Painter',
      mason: 'Mason',
      cleaner: 'Cleaner',
      gardener: 'Gardener',
      mechanic: 'Mechanic',
      other: 'Other',
    };
    return labels[type] || type;
  };

  const calculateWorkerDistance = () => {
    if (location.latitude && worker?.location?.coordinates) {
      return calculateDistance(
        location.latitude,
        location.longitude,
        worker.location.coordinates[1],
        worker.location.coordinates[0]
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="worker-detail-page">
        <div className="container">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading worker details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !worker) {
    return (
      <div className="worker-detail-page">
        <div className="container">
          <div className="error-container">
            <h2>Worker Not Found</h2>
            <p>{error || 'The worker you are looking for does not exist.'}</p>
            <Link to="/" className="btn btn-primary">
              <ArrowLeft size={16} />
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const distance = calculateWorkerDistance();

  return (
    <div className="worker-detail-page">
      <div className="container">
        {/* Back Button */}
        <div className="page-header">
          <Link to="/" className="back-button">
            <ArrowLeft size={20} />
            Back to Workers
          </Link>
        </div>

        <div className="worker-detail-container">
          {/* Worker Header */}
          <div className="worker-header">
            <div className="worker-photo-large">
              {worker.photo ? (
                <img src={worker.photo} alt={worker.name} />
              ) : (
                <div className="photo-placeholder-large">
                  {getWorkerTypeIcon(worker.workerType)}
                </div>
              )}
              {worker.isVerified && (
                <div className="verified-badge-large">
                  <Shield size={20} />
                </div>
              )}
            </div>

            <div className="worker-info-header">
              <h1>{worker.name}</h1>
              <p className="worker-type-large">
                {getWorkerTypeIcon(worker.workerType)} {getWorkerTypeLabel(worker.workerType)}
              </p>

              <div className="worker-stats-large">
                <div className="stat-item">
                  <Star size={18} fill="currentColor" />
                  <span className="stat-value">
                    {worker.rating ? worker.rating.toFixed(1) : 'New'}
                  </span>
                  {worker.totalRatings > 0 && (
                    <span className="stat-label">({worker.totalRatings} reviews)</span>
                  )}
                </div>

                <div className="stat-item">
                  <Clock size={18} />
                  <span className="stat-value">{worker.experience}</span>
                  <span className="stat-label">years experience</span>
                </div>

                <div className="stat-item">
                  <IndianRupee size={18} />
                  <span className="stat-value">₹{worker.dailyCharge}</span>
                  <span className="stat-label">per day</span>
                </div>

                {distance && (
                  <div className="stat-item">
                    <MapPin size={18} />
                    <span className="stat-value">{distance} km</span>
                    <span className="stat-label">away</span>
                  </div>
                )}
              </div>

              {worker.isActive ? (
                <div className="status-badge active">
                  <CheckCircle size={16} />
                  Available
                </div>
              ) : (
                <div className="status-badge inactive">
                  <Clock size={16} />
                  Unavailable
                </div>
              )}
            </div>
          </div>

          {/* Contact Actions */}
          <div className="contact-actions">
            <button
              onClick={() => handleContactClick('phone', worker.phone)}
              className="btn btn-primary contact-btn"
            >
              <Phone size={18} />
              Call Now
            </button>
            
            <button
              onClick={() => handleContactClick('email', worker.email)}
              className="btn btn-outline contact-btn"
            >
              <Mail size={18} />
              Send Email
            </button>

            <button
              onClick={() => {
                navigator.share ? 
                  navigator.share({
                    title: `${worker.name} - ${getWorkerTypeLabel(worker.workerType)}`,
                    text: `Check out this ${getWorkerTypeLabel(worker.workerType)} on WorkerConnect`,
                    url: window.location.href
                  }) :
                  navigator.clipboard.writeText(window.location.href).then(() => {
                    toast.success('Link copied to clipboard!');
                  })
              }}
              className="btn btn-outline contact-btn"
            >
              <MessageCircle size={18} />
              Share
            </button>
          </div>

          {/* Worker Details */}
          <div className="worker-detail-content">
            {/* Basic Information */}
            <div className="detail-section">
              <h3>Contact Information</h3>
              <div className="detail-grid">
                <div className="detail-item">
                  <Phone size={16} />
                  <div>
                    <label>Phone</label>
                    <span>{worker.phone}</span>
                  </div>
                </div>

                <div className="detail-item">
                  <Mail size={16} />
                  <div>
                    <label>Email</label>
                    <span>{worker.email}</span>
                  </div>
                </div>

                <div className="detail-item">
                  <MapPin size={16} />
                  <div>
                    <label>Address</label>
                    <span>{worker.address}</span>
                  </div>
                </div>

                <div className="detail-item">
                  <Calendar size={16} />
                  <div>
                    <label>Member Since</label>
                    <span>{new Date(worker.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Professional Information */}
            <div className="detail-section">
              <h3>Professional Details</h3>
              <div className="detail-grid">
                <div className="detail-item">
                  <User size={16} />
                  <div>
                    <label>Specialization</label>
                    <span>{getWorkerTypeIcon(worker.workerType)} {getWorkerTypeLabel(worker.workerType)}</span>
                  </div>
                </div>

                <div className="detail-item">
                  <Clock size={16} />
                  <div>
                    <label>Experience</label>
                    <span>{worker.experience} years</span>
                  </div>
                </div>

                <div className="detail-item">
                  <IndianRupee size={16} />
                  <div>
                    <label>Daily Rate</label>
                    <span>₹{worker.dailyCharge} per day</span>
                  </div>
                </div>

                <div className="detail-item">
                  <Star size={16} />
                  <div>
                    <label>Rating</label>
                    <span>
                      {worker.rating ? `${worker.rating.toFixed(1)}/5` : 'No ratings yet'}
                      {worker.totalRatings > 0 && ` (${worker.totalRatings} reviews)`}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Verification Status */}
            <div className="detail-section">
              <h3>Verification Status</h3>
              <div className="verification-status">
                <div className={`verification-item ${worker.isVerified ? 'verified' : 'pending'}`}>
                  <Shield size={16} />
                  <span>Identity Verification</span>
                  <div className="status">
                    {worker.isVerified ? (
                      <CheckCircle size={16} className="verified-icon" />
                    ) : (
                      <Clock size={16} className="pending-icon" />
                    )}
                    {worker.isVerified ? 'Verified' : 'Pending'}
                  </div>
                </div>

                <div className={`verification-item ${worker.phone ? 'verified' : 'pending'}`}>
                  <Phone size={16} />
                  <span>Phone Number</span>
                  <div className="status">
                    <CheckCircle size={16} className="verified-icon" />
                    Verified
                  </div>
                </div>

                <div className={`verification-item ${worker.email ? 'verified' : 'pending'}`}>
                  <Mail size={16} />
                  <span>Email Address</span>
                  <div className="status">
                    <CheckCircle size={16} className="verified-icon" />
                    Verified
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Hire Notice */}
            {user && user.userType === 'owner' && worker.isActive && (
              <div className="hire-notice">
                <h4>💼 Ready to Hire?</h4>
                <p>Contact {worker.name} directly using the phone or email buttons above. Make sure to discuss your requirements, timeline, and confirm the daily rate before starting work.</p>
                <div className="hire-tips">
                  <h5>💡 Hiring Tips:</h5>
                  <ul>
                    <li>Discuss the scope of work clearly</li>
                    <li>Confirm availability and timeline</li>
                    <li>Ask about material costs if applicable</li>
                    <li>Request references for large projects</li>
                  </ul>
                </div>
              </div>
            )}

            {/* Not logged in notice */}
            {!user && (
              <div className="auth-notice">
                <h4>🔐 Join WorkerConnect</h4>
                <p>Sign up to access more features and connect with workers more easily.</p>
                <div className="auth-actions">
                  <Link to="/register" className="btn btn-primary">Register</Link>
                  <Link to="/login" className="btn btn-outline">Login</Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkerDetailPage;