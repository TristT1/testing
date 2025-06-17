import React from 'react';

// Mode help tooltip component - for explaining the mode itself
const ModeHelpTooltip = ({ onClose }) => {
  return (
    <div className="mode-help-overlay">
      <div className="mode-help-content">
        <h4>Auto Find Path Mode Help</h4>
        <button className="close-button" onClick={onClose}>×</button>
        <div className="help-text">
          <p><strong>Description:</strong> In this mode, the system automatically calculates the optimal vehicle routes using advanced algorithms.</p>
          <p><strong>How to use:</strong></p>
          <ol>
            <li>Make sure you have set up points and selected a start point in "Setup Points" mode</li>
            <li>Set a maximum capacity value for each vehicle (or leave as 0 for unlimited capacity)</li>
            <li>Select an algorithm from the dropdown menu</li>
            <li>Click "Auto Solve" button to calculate the routes</li>
            <li>Review the results showing total distance, estimated time, and vehicle routes</li>
            <li>The map will display each vehicle's route with a different color</li>
          </ol>
          <p><strong>Key Features:</strong></p>
          <ul>
            <li><strong>Vehicle Capacity Constraints:</strong> Limit how many points each vehicle can visit</li>
            <li><strong>Automated Vehicle Allocation:</strong> The system calculates the optimal number of vehicles needed</li>
            <li><strong>Multiple Algorithms:</strong> Choose between different algorithms for route optimization</li>
            <li><strong>Visual Results:</strong> See color-coded routes for each vehicle on the map</li>
          </ul>
          <p><strong>Algorithm Options:</strong></p>
          <ul>
            <li><strong>Capacitated Savings:</strong> Optimizes routes while respecting vehicle capacity limits</li>
            <li><strong>Clarke-Wright:</strong> Classic savings algorithm for vehicle routing problems</li>
          </ul>
          <p><strong>Tips:</strong></p>
          <ul>
            <li>For classic VRP without capacity constraints, set capacity to 0 (unlimited)</li>
            <li>Try different algorithms to compare results and find the most efficient solution</li>
            <li>All vehicles start from and return to the designated start point (depot)</li>
            <li>The algorithm automatically minimizes both total distance and number of vehicles</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ModeHelpTooltip; 