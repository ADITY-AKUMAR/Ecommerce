import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLocation } from '../context/LocationContext';
import { 
  Menu, 
  X, 
  User, 
  LogOut, 
  Settings, 
  MapPin,
  Home,
  UserPlus,
  LogIn
} from 'lucide-react';

const Header = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { location, getCurrentLocation } = useLocation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setIsUserMenuOpen(false);
    navigate('/');
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleUserMenu = () => {
    setIsUserMenuOpen(!isUserMenuOpen);
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          {/* Logo */}
          <Link to="/" className="logo">
            <div className="logo-icon">🔧</div>
            <span className="logo-text">WorkerConnect</span>
          </Link>

          {/* Location Display */}
          {location.latitude && (
            <div className="location-display">
              <MapPin size={16} />
              <span className="location-text">
                {location.address ? 
                  location.address.split(',')[0] : 
                  `${location.latitude.toFixed(2)}, ${location.longitude.toFixed(2)}`
                }
              </span>
              <button 
                onClick={getCurrentLocation}
                className="location-refresh"
                title="Update location"
              >
                📍
              </button>
            </div>
          )}

          {/* Desktop Navigation */}
          <nav className="desktop-nav">
            <Link to="/" className="nav-link">
              <Home size={18} />
              Home
            </Link>
            
            {!isAuthenticated ? (
              <>
                <Link to="/register" className="nav-link">
                  <UserPlus size={18} />
                  Register
                </Link>
                <Link to="/login" className="nav-link login-btn">
                  <LogIn size={18} />
                  Login
                </Link>
              </>
            ) : (
              <div className="user-menu-container">
                <button 
                  onClick={toggleUserMenu}
                  className="user-menu-trigger"
                >
                  <div className="user-avatar">
                    {user?.photo ? (
                      <img src={user.photo} alt={user.name} />
                    ) : (
                      <User size={20} />
                    )}
                  </div>
                  <span className="user-name">{user?.name}</span>
                </button>

                {isUserMenuOpen && (
                  <div className="user-menu-dropdown">
                    <div className="user-info">
                      <p className="user-name-full">{user?.name}</p>
                      <p className="user-type">{user?.userType}</p>
                    </div>
                    <div className="menu-divider"></div>
                    <Link 
                      to="/profile" 
                      className="dropdown-item"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      <Settings size={16} />
                      Profile
                    </Link>
                    <button 
                      onClick={handleLogout}
                      className="dropdown-item logout"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <button 
            className="mobile-menu-btn"
            onClick={toggleMenu}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="mobile-nav">
            <Link 
              to="/" 
              className="mobile-nav-link"
              onClick={() => setIsMenuOpen(false)}
            >
              <Home size={18} />
              Home
            </Link>
            
            {!isAuthenticated ? (
              <>
                <Link 
                  to="/register" 
                  className="mobile-nav-link"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <UserPlus size={18} />
                  Register
                </Link>
                <Link 
                  to="/login" 
                  className="mobile-nav-link"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <LogIn size={18} />
                  Login
                </Link>
              </>
            ) : (
              <>
                <div className="mobile-user-info">
                  <div className="user-avatar">
                    {user?.photo ? (
                      <img src={user.photo} alt={user.name} />
                    ) : (
                      <User size={20} />
                    )}
                  </div>
                  <div>
                    <p className="user-name-full">{user?.name}</p>
                    <p className="user-type">{user?.userType}</p>
                  </div>
                </div>
                <div className="menu-divider"></div>
                <Link 
                  to="/profile" 
                  className="mobile-nav-link"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Settings size={18} />
                  Profile
                </Link>
                <button 
                  onClick={() => {
                    handleLogout();
                    setIsMenuOpen(false);
                  }}
                  className="mobile-nav-link logout"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Overlay for mobile menu */}
      {isMenuOpen && <div className="mobile-overlay" onClick={() => setIsMenuOpen(false)}></div>}
      {isUserMenuOpen && <div className="dropdown-overlay" onClick={() => setIsUserMenuOpen(false)}></div>}
    </header>
  );
};

export default Header;