import React from 'react';
import '../../../styles/modes/autoMode.css';


const ModeHelpTooltip = ({ onClose }) => {
  return (
    <div className="mode-help-overlay">
      <div className="mode-help-content">
        <h4>Auto Path Mode Help</h4>
        <button className="close-button" onClick={onClose}>×</button>
        <div className="help-text">
          <p><strong>Description:</strong> In this mode, the system automatically calculates the shortest possible tour using advanced TSP algorithms.</p>
          <p><strong>How to use:</strong></p>
          <ol>
            <li>Make sure you have set up points and selected a start point in "Setup Points" mode</li>
            <li>Select an algorithm from the dropdown menu</li>
            <li>Click "Auto Solve" button to calculate the optimal path</li>
            <li>Review the results showing total distance, estimated time, and the complete route</li>
            <li>The map will display the optimized path between all points</li>
            <li>You can save this solution for later comparison</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default ModeHelpTooltip; 