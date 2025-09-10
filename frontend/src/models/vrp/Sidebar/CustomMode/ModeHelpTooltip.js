import React from 'react';

// Mode help tooltip component
const ModeHelpTooltip = ({ onClose }) => {
  return (
    <div className="mode-help-overlay">
      <div className="mode-help-content">
        <h4>Custom Path Mode Help</h4>
        <button className="close-button" onClick={onClose}>×</button>
        <div className="help-text">
          <p>Manually design routes for each vehicle.</p>
          <p><strong>Steps:</strong></p>
          <ol>
            <li>Set number of vehicles (1-10)</li>
            <li>Select vehicle and add points to its route</li>
            <li>Assign all points to vehicles</li>
            <li>Click "Confirm all paths"</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default ModeHelpTooltip; 