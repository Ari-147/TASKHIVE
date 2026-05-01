import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';
import './NotFound.css';

const NotFound = () => {
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate('/');
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <div className="not-found-page">
      <div className="not-found-content">
        {/* Animated 404 */}
        <div className="not-found-graphic">
          <span className="digit">4</span>
          <div className="zero-container">
            <div className="zero">
              <div className="zero-inner" />
            </div>
          </div>
          <span className="digit">4</span>
        </div>

        {/* Message */}
        <h1 className="not-found-title">Page Not Found</h1>
        <p className="not-found-description">
          Oops! The page you're looking for doesn't exist or has been moved.
        </p>

        {/* Actions */}
        <div className="not-found-actions">
          <Button variant="primary" onClick={handleGoHome}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9,22 9,12 15,12 15,22" />
            </svg>
            Go to Home
          </Button>
          <Button variant="ghost" onClick={handleGoBack}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12,19 5,12 12,5" />
            </svg>
            Go Back
          </Button>
        </div>

        {/* Decorative elements */}
        <div className="not-found-decoration">
          <div className="floating-shape shape-1" />
          <div className="floating-shape shape-2" />
          <div className="floating-shape shape-3" />
        </div>
      </div>
    </div>
  );
};

export default NotFound;
