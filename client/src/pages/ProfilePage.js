import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLocation } from '../context/LocationContext';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  IndianRupee, 
  Edit3, 
  Save, 
  X,
  Shield,
  Star,
  Clock,
  CheckCircle
} from 'lucide-react';

const ProfilePage = () => {
  const { user, updateProfile, changePassword } = useAuth();
  const { getCurrentLocation } = useLocation();
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    address: user?.address || '',
    workerType: user?.workerType || '',
    dailyCharge: user?.dailyCharge || '',
    experience: user?.experience || 0,
    latitude: user?.location?.coordinates?.[1] || '',
    longitude: user?.location?.coordinates?.[0] || '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState({});

  const workerTypes = [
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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    const updateData = { ...formData };
    
    // Add location data for workers
    if (user.userType === 'worker' && formData.latitude && formData.longitude) {
      updateData.latitude = parseFloat(formData.latitude);
      updateData.longitude = parseFloat(formData.longitude);
    }

    const result = await updateProfile(updateData);
    if (result.success) {
      setIsEditing(false);
    }
    setLoading(false);
  };

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setErrors({ password: 'New passwords do not match' });
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setErrors({ password: 'Password must be at least 6 characters' });
      return;
    }

    setLoading(true);
    const result = await changePassword(passwordData.currentPassword, passwordData.newPassword);
    if (result.success) {
      setIsChangingPassword(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    }
    setLoading(false);
  };

  const handleGetLocation = async () => {
    try {
      await getCurrentLocation();
      // The location will be updated in the context and we can access it
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  const getWorkerTypeLabel = (type) => {
    const worker = workerTypes.find(w => w.value === type);
    return worker ? `${worker.icon} ${worker.label}` : type;
  };

  if (!user) {
    return (
      <div className="profile-page">
        <div className="container">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-container">
          {/* Profile Header */}
          <div className="profile-header">
            <div className="profile-avatar">
              {user.photo ? (
                <img src={user.photo} alt={user.name} />
              ) : (
                <User size={64} />
              )}
              {user.isVerified && (
                <div className="verified-badge">
                  <Shield size={16} />
                </div>
              )}
            </div>
            
            <div className="profile-info">
              <h1>{user.name}</h1>
              <p className="user-type">
                {user.userType === 'worker' && user.workerType && getWorkerTypeLabel(user.workerType)}
                {user.userType === 'owner' && '🏠 Property Owner'}
                {user.userType === 'admin' && '👑 Administrator'}
              </p>
              
              {user.userType === 'worker' && (
                <div className="worker-stats">
                  <div className="stat">
                    <Star size={16} />
                    <span>{user.rating ? user.rating.toFixed(1) : 'New'}</span>
                  </div>
                  <div className="stat">
                    <Clock size={16} />
                    <span>{user.experience} years</span>
                  </div>
                  {user.dailyCharge && (
                    <div className="stat">
                      <IndianRupee size={16} />
                      <span>₹{user.dailyCharge}/day</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="profile-actions">
              {!isEditing ? (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="btn btn-outline"
                >
                  <Edit3 size={16} />
                  Edit Profile
                </button>
              ) : (
                <div className="edit-actions">
                  <button 
                    onClick={handleSaveProfile}
                    disabled={loading}
                    className="btn btn-primary"
                  >
                    <Save size={16} />
                    {loading ? 'Saving...' : 'Save'}
                  </button>
                  <button 
                    onClick={() => setIsEditing(false)}
                    className="btn btn-outline"
                  >
                    <X size={16} />
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Profile Content */}
          <div className="profile-content">
            {/* Basic Information */}
            <div className="profile-section">
              <h3>Basic Information</h3>
              <div className="profile-fields">
                <div className="field-group">
                  <label>Full Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="form-input"
                    />
                  ) : (
                    <div className="field-value">
                      <User size={16} />
                      <span>{user.name}</span>
                    </div>
                  )}
                </div>

                <div className="field-group">
                  <label>Email</label>
                  <div className="field-value">
                    <Mail size={16} />
                    <span>{user.email}</span>
                    {user.isVerified && <CheckCircle size={16} className="verified" />}
                  </div>
                </div>

                <div className="field-group">
                  <label>Phone</label>
                  <div className="field-value">
                    <Phone size={16} />
                    <span>{user.phone}</span>
                  </div>
                </div>

                <div className="field-group">
                  <label>Address</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      className="form-input"
                    />
                  ) : (
                    <div className="field-value">
                      <MapPin size={16} />
                      <span>{user.address}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Worker Information */}
            {user.userType === 'worker' && (
              <div className="profile-section">
                <h3>Worker Information</h3>
                <div className="profile-fields">
                  <div className="field-group">
                    <label>Worker Type</label>
                    {isEditing ? (
                      <select
                        name="workerType"
                        value={formData.workerType}
                        onChange={handleInputChange}
                        className="form-select"
                      >
                        {workerTypes.map(type => (
                          <option key={type.value} value={type.value}>
                            {type.icon} {type.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="field-value">
                        <span>{getWorkerTypeLabel(user.workerType)}</span>
                      </div>
                    )}
                  </div>

                  <div className="field-group">
                    <label>Daily Charge (₹)</label>
                    {isEditing ? (
                      <input
                        type="number"
                        name="dailyCharge"
                        value={formData.dailyCharge}
                        onChange={handleInputChange}
                        className="form-input"
                        min="0"
                      />
                    ) : (
                      <div className="field-value">
                        <IndianRupee size={16} />
                        <span>₹{user.dailyCharge}/day</span>
                      </div>
                    )}
                  </div>

                  <div className="field-group">
                    <label>Experience (years)</label>
                    {isEditing ? (
                      <input
                        type="number"
                        name="experience"
                        value={formData.experience}
                        onChange={handleInputChange}
                        className="form-input"
                        min="0"
                      />
                    ) : (
                      <div className="field-value">
                        <Clock size={16} />
                        <span>{user.experience} years</span>
                      </div>
                    )}
                  </div>

                  {/* Location */}
                  {isEditing && (
                    <div className="field-group location-fields">
                      <label>Location</label>
                      <div className="location-inputs">
                        <input
                          type="number"
                          name="latitude"
                          value={formData.latitude}
                          onChange={handleInputChange}
                          placeholder="Latitude"
                          className="form-input"
                          step="any"
                        />
                        <input
                          type="number"
                          name="longitude"
                          value={formData.longitude}
                          onChange={handleInputChange}
                          placeholder="Longitude"
                          className="form-input"
                          step="any"
                        />
                        <button
                          type="button"
                          onClick={handleGetLocation}
                          className="btn btn-outline"
                        >
                          📍 Get Current
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Security */}
            <div className="profile-section">
              <h3>Security</h3>
              {!isChangingPassword ? (
                <button 
                  onClick={() => setIsChangingPassword(true)}
                  className="btn btn-outline"
                >
                  Change Password
                </button>
              ) : (
                <div className="password-change-form">
                  <div className="field-group">
                    <label>Current Password</label>
                    <input
                      type="password"
                      name="currentPassword"
                      value={passwordData.currentPassword}
                      onChange={handlePasswordChange}
                      className="form-input"
                    />
                  </div>
                  
                  <div className="field-group">
                    <label>New Password</label>
                    <input
                      type="password"
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      className="form-input"
                    />
                  </div>
                  
                  <div className="field-group">
                    <label>Confirm New Password</label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      className="form-input"
                    />
                  </div>

                  {errors.password && (
                    <span className="error-message">{errors.password}</span>
                  )}

                  <div className="password-actions">
                    <button 
                      onClick={handleChangePassword}
                      disabled={loading}
                      className="btn btn-primary"
                    >
                      {loading ? 'Updating...' : 'Update Password'}
                    </button>
                    <button 
                      onClick={() => {
                        setIsChangingPassword(false);
                        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                        setErrors({});
                      }}
                      className="btn btn-outline"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;