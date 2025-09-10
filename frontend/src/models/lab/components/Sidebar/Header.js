// Lab sidebar header component

import React from 'react';
import { useNavigate } from 'react-router-dom';


const Header = () => {
  // Hook for programmatic navigation
  const navigate = useNavigate();

  /**
   * Handles navigation to home page
   * Provides a clean way to return to the main application
   */
  const handleGoHome = () => {
    navigate('/');
  };

  return (
    <div className="sidebar-header">
      <h2>Shortest Path Lab</h2>
      <button 
        onClick={handleGoHome} 
        className="home-button"
        aria-label="Return to Home"
      >
        Return to Home
      </button>
    </div>
  );
};

export default Header; 