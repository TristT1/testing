import React from 'react';

// Mode help tooltip component
const ModeHelpTooltip = ({ onClose }) => {
  return (
    <div className="mode-help-overlay">
      <div className="mode-help-content">
        <h4>Set Path Points Mode Help</h4>
        <button className="close-button" onClick={onClose}>×</button>
        <div className="help-text">
          <p><strong>Description:</strong> In this mode, you set up the location points that will be used for route planning in the VRP problem.</p>
          <p><strong>How to use:</strong></p>
          <ol>
            <li>Select a submode: "Map Points" to click on the map or "Manual Input" to enter coordinates</li>
            <li>In Map Points mode, click directly on the map to add points to your problem</li>
            <li>In Manual Input mode, enter latitude and longitude values to add precise locations</li>
            <li>Click the "S" button next to a point to designate it as the depot (start/end point)</li>
            <li>Set a maximum capacity value for your vehicles if needed</li>
            <li>Use "Download Points" to save your current points to a file</li>
            <li>Use "Load Points" to import previously saved points</li>
          </ol>
          <p><strong>Key Concepts:</strong></p>
          <ul>
            <li><strong>Start Point (Depot):</strong> The central location where all vehicles start from and return to</li>
            <li><strong>Customer Points:</strong> The locations that need to be visited by your vehicles</li>
            <li><strong>Max Capacity:</strong> The maximum number of points a single vehicle can handle</li>
          </ul>
          <p><strong>Important Notes:</strong></p>
          <ul>
            <li>You <strong>must</strong> designate one point as the start point (depot) for the VRP</li>
            <li>You need at least one customer point in addition to the start point</li>
            <li>Points can be deleted by clicking the "×" button next to them in the list</li>
            <li>The maximum capacity applies to all vehicles in Auto Mode</li>
            <li>All points must be added before moving to route planning modes</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ModeHelpTooltip; 