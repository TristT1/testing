import React from 'react';

// Mode help tooltip component
const ModeHelpTooltip = ({ onClose }) => {
  return (
    <div className="mode-help-overlay">
      <div className="mode-help-content">
        <h4>Compare Mode Help</h4>
        <button className="close-button" onClick={onClose}>×</button>
        <div className="help-text">
          <p>Compare auto-generated and manually planned routes.</p>
          <p><strong>Steps:</strong></p>
          <ol>
            <li>Create routes in both Auto and Custom modes</li>
            <li>Switch to Compare Mode to see comparison</li>
            <li>Review distance, vehicle count, and efficiency</li>
          </ol>

        </div>
      </div>
    </div>
  );
};

export default ModeHelpTooltip; 