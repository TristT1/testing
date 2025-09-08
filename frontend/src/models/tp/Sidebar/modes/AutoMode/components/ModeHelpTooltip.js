import React from 'react';
import '../../../styles/modes/autoMode.css';

/**
 * Help tooltip component for Auto Mode
 * 
 * @param {Object} props
 * @param {Function} props.onClose - Function to close the tooltip
 * @param {string} props.title - Title of the help dialog
 * @param {React.ReactNode} props.children - Content to display
 * @returns {JSX.Element}
 */
const ModeHelpTooltip = ({ onClose, title = "Mode Help", children }) => {
  return (
    <div className="mode-help-overlay">
      <div className="mode-help-content">
        <h4>{title}</h4>
        <button className="close-button" onClick={onClose}>×</button>
        {children}
      </div>
    </div>
  );
};

export default ModeHelpTooltip; 