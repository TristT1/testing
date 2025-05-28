import React from 'react';
import '../../../styles/modes/setupMode.css';

/**
 * Mode help tooltip component for SetupMode
 */
const ModeHelpTooltip = ({ onClose }) => {
  return (
    <div className="mode-help-overlay">
      <div className="mode-help-content">
        <h4>Setup Points Mode Help</h4>
        <button className="close-button" onClick={onClose}>×</button>
        <div className="help-text">
          <p><strong>Description:</strong> In this mode, you set up the location points that will be used for route planning in the TSP problem.</p>
          <p><strong>How to use:</strong></p>
          <ol>
            <li>Select a submode: "Map Points" to click on the map or "Manual Input" to enter coordinates</li>
            <li>In Map Points mode, click directly on the map to add points to your problem</li>
            <li>In Manual Input mode, enter latitude and longitude values to add precise locations</li>
            <li>Click the "S" button next to a point to designate it as the start point</li>
            <li>Use "Download Points" to save your current points to a file</li>
            <li>Use "Load Points" to import previously saved points</li>
            <li>Points can be deleted by clicking the "×" button next to them in the list</li>
          </ol>
          <p><strong>Key Concepts:</strong></p>
          <ul>
            <li><strong>Start Point:</strong> The location where your route will begin and end (forming a complete tour)</li>
            <li><strong>Customer Points:</strong> The locations that need to be visited exactly once</li>
            <li><strong>TSP Tour:</strong> A route that visits all points exactly once and returns to the start</li>
          </ul>
          <p><strong>Important Notes:</strong></p>
          <ul>
            <li>You should designate one point as the start point for better visualization</li>
            <li>You need at least 3 points total to create a meaningful TSP route</li>
            <li>All points must be added before moving to route planning modes</li>
            <li>The objective in TSP is to find the shortest possible route that visits all points</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ModeHelpTooltip; 