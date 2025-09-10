import React from 'react';

// Mode help tooltip component - for explaining the mode itself
const ModeHelpTooltip = ({ onClose }) => {
  return (
    <div className="mode-help-overlay">
      <div className="mode-help-content">
        <h4>Auto Find Path Mode Help</h4>
        <button className="close-button" onClick={onClose}>×</button>
        <div className="help-text">
          <p>Automatically calculate optimal vehicle routes using algorithms.</p>
          <p><strong>Steps:</strong></p>
          <ol>
            <li>Set up points and start point in Setup mode</li>
            <li>Set vehicle capacity (0 for unlimited)</li>
            <li>Select algorithm and click "Auto Solve"</li>
            <li>View results and color-coded routes on map</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default ModeHelpTooltip; 