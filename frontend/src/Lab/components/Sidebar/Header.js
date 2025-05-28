/**
 * Header Component
 * Displays the lab title and provides navigation back to home page.
 */
import React from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Header section with title and home navigation
 * @returns {JSX.Element} The rendered header component
 */
const Header = () => {
  const navigate = useNavigate();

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