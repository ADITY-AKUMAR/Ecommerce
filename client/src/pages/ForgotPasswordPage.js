import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Phone, ArrowLeft } from 'lucide-react';

const ForgotPasswordPage = () => {
  const { forgotPassword } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!identifier.trim()) {
      setError('Please enter your email or phone number');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await forgotPassword(identifier.trim());
      if (result.success) {
        setSuccess(true);
        setResetToken(result.resetToken);
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="forgot-password-page">
        <div className="container">
          <div className="forgot-password-container">
            <div className="success-message">
              <div className="success-icon">✅</div>
              <h1>Reset Link Sent!</h1>
              <p>We've sent password reset instructions to your email/phone.</p>
              {resetToken && (
                <div className="reset-token-display">
                  <p><strong>Demo Reset Token:</strong></p>
                  <code>{resetToken}</code>
                  <p className="token-note">Use this token in the reset password page</p>
                </div>
              )}
              <Link to="/reset-password" className="btn btn-primary">
                Reset Password
              </Link>
              <Link to="/login" className="back-link">
                <ArrowLeft size={16} />
                Back to Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="forgot-password-page">
      <div className="container">
        <div className="forgot-password-container">
          <div className="forgot-password-header">
            <h1>Forgot Password?</h1>
            <p>Enter your email or phone number and we'll send you reset instructions</p>
          </div>

          <form onSubmit={handleSubmit} className="forgot-password-form">
            <div className="form-group">
              <label htmlFor="identifier">Email or Phone Number</label>
              <div className="input-group">
                {identifier.includes('@') ? <Mail size={20} /> : <Phone size={20} />}
                <input
                  type="text"
                  id="identifier"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter your email or phone number"
                  className={error ? 'error' : ''}
                />
              </div>
              {error && <span className="error-message">{error}</span>}
            </div>

            <div className="form-actions">
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary btn-large"
              >
                {loading ? 'Sending...' : 'Send Reset Instructions'}
              </button>
            </div>
          </form>

          <div className="forgot-password-footer">
            <Link to="/login" className="back-link">
              <ArrowLeft size={16} />
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;