import React from 'react';

// Mode help tooltip component
const ModeHelpTooltip = ({ onClose }) => {
  return (
    <div className="mode-help-overlay">
      <div className="mode-help-content">
        <h4>Custom Path Mode Help</h4>
        <button className="close-button" onClick={onClose}>×</button>
        <div className="help-text">
          <p><strong>Description:</strong> In this mode, you can manually design routes for each vehicle in your fleet.</p>
          <p><strong>How to use:</strong></p>
          <ol>
            <li>Make sure you have set up points and selected a start point in "Set Path Points" mode</li>
            <li>Enter the number of vehicles (1-10) in your fleet in the input field</li>
            <li>Select a vehicle from the grid to begin planning its route</li>
            <li>Add points to the selected vehicle's route by clicking on them in the "Points to add" section</li>
            <li>Repeat for all vehicles until all customer points have been assigned</li>
            <li>Click "Confirm all paths" when you're satisfied with your routes</li>
          </ol>
          <p><strong>Key Features:</strong></p>
          <ul>
            <li><strong>Multi-Vehicle Planning:</strong> Design custom routes for each vehicle</li>
            <li><strong>Point Assignment:</strong> Each customer point can only be assigned to one vehicle</li>
            <li><strong>Path Customization:</strong> Full control over which points each vehicle visits</li>
            <li><strong>Undo Function:</strong> Use the "Undo last point" button to remove the last added point</li>
          </ul>
          <p><strong>Tips:</strong></p>
          <ul>
            <li>Each vehicle's route automatically starts and ends at the designated start point</li>
            <li>You can reset individual vehicle paths or all paths at once</li>
            <li>All customer points must be assigned to a vehicle before confirming</li>
            <li>You can directly type the number of vehicles needed (between 1-10)</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ModeHelpTooltip; 