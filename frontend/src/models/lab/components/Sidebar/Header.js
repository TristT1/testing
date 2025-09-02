/**
 * @fileoverview Laboratory Header Component
 * 
 * This module provides the header section for the LogiSim laboratory
 * sidebar. It includes:
 * - Laboratory title display
 * - Navigation controls
 * - Visual branding elements
 * 
 * The header maintains consistent styling and provides clear
 * navigation options for users.
 * 
 * @module Header
 * @requires react
 * @requires react-router-dom
 */

import React from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Laboratory header component
 * 
 * This component serves as the top section of the laboratory sidebar,
 * providing:
 * 1. Visual Identity
 *    - Laboratory title
 *    - Consistent branding
 * 
 * 2. Navigation
 *    - Home page link
 *    - Clear navigation feedback
 * 
 * Styling:
 * - Uses 'sidebar-header' class for container
 * - Uses 'home-button' class for navigation button
 * - Maintains consistent height and padding
 * - Provides hover and focus states
 * 
 * @component
 * @example
 * return (
 *   <Header />
 * );
 */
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