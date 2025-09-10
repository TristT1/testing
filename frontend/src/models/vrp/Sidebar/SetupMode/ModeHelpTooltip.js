import React from 'react';

// Mode help tooltip component
const ModeHelpTooltip = ({ onClose }) => {
  return (
    <div className="mode-help-overlay">
      <div className="mode-help-content">
        <h4>Set Path Points Mode Help</h4>
        <button className="close-button" onClick={onClose}>×</button>
        <div className="help-text">
          <p>Set up location points for route planning.</p>
          <p><strong>Steps:</strong></p>
          <ol>
            <li>Add points by clicking map or entering coordinates</li>
            <li>Click "S" button to set depot (start/end point)</li>
            <li>Set vehicle capacity if needed</li>
            <li>Save/load points using buttons</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default ModeHelpTooltip; 