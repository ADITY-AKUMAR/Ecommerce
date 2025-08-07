import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          {/* Company Info */}
          <div className="footer-section">
            <div className="footer-logo">
              <div className="logo-icon">🔧</div>
              <span className="logo-text">WorkerConnect</span>
            </div>
            <p className="footer-description">
              Connecting skilled workers with homeowners who need reliable services. 
              Find trusted professionals in your area for all your home improvement needs.
            </p>
            <div className="social-links">
              <a href="#" className="social-link" aria-label="Facebook">
                <Facebook size={20} />
              </a>
              <a href="#" className="social-link" aria-label="Twitter">
                <Twitter size={20} />
              </a>
              <a href="#" className="social-link" aria-label="Instagram">
                <Instagram size={20} />
              </a>
              <a href="#" className="social-link" aria-label="LinkedIn">
                <Linkedin size={20} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-section">
            <h3 className="footer-title">Quick Links</h3>
            <ul className="footer-links">
              <li><Link to="/" className="footer-link">Home</Link></li>
              <li><Link to="/register" className="footer-link">Join as Worker</Link></li>
              <li><Link to="/register" className="footer-link">Find Workers</Link></li>
              <li><Link to="#" className="footer-link">About Us</Link></li>
              <li><Link to="#" className="footer-link">How It Works</Link></li>
            </ul>
          </div>

          {/* Worker Categories */}
          <div className="footer-section">
            <h3 className="footer-title">Worker Categories</h3>
            <ul className="footer-links">
              <li><Link to="/?category=plumber" className="footer-link">Plumbers</Link></li>
              <li><Link to="/?category=electrician" className="footer-link">Electricians</Link></li>
              <li><Link to="/?category=carpenter" className="footer-link">Carpenters</Link></li>
              <li><Link to="/?category=painter" className="footer-link">Painters</Link></li>
              <li><Link to="/?category=cleaner" className="footer-link">Cleaners</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="footer-section">
            <h3 className="footer-title">Contact Us</h3>
            <div className="contact-info">
              <div className="contact-item">
                <Phone size={16} />
                <span>+91 98765 43210</span>
              </div>
              <div className="contact-item">
                <Mail size={16} />
                <span>support@workerconnect.com</span>
              </div>
              <div className="contact-item">
                <MapPin size={16} />
                <span>New Delhi, India</span>
              </div>
            </div>
            
            {/* App Download Links */}
            <div className="app-links">
              <h4 className="app-title">Download Our App</h4>
              <div className="app-buttons">
                <a href="#" className="app-button">
                  <img src="/images/google-play.png" alt="Google Play" />
                </a>
                <a href="#" className="app-button">
                  <img src="/images/app-store.png" alt="App Store" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <div className="footer-bottom-content">
            <p className="copyright">
              © 2024 WorkerConnect. All rights reserved.
            </p>
            <div className="footer-bottom-links">
              <Link to="#" className="footer-bottom-link">Privacy Policy</Link>
              <Link to="#" className="footer-bottom-link">Terms of Service</Link>
              <Link to="#" className="footer-bottom-link">Cookie Policy</Link>
              <Link to="#" className="footer-bottom-link">Help Center</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;