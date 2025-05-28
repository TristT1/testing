import React from 'react';

// Mode help tooltip component
const ModeHelpTooltip = ({ onClose }) => {
  return (
    <div className="mode-help-overlay">
      <div className="mode-help-content">
        <h4>Compare Mode Help</h4>
        <button className="close-button" onClick={onClose}>×</button>
        <div className="help-text">
          <p><strong>Description:</strong> In this mode, you can compare the performance between algorithm-generated routes and your manually planned routes.</p>
          <p><strong>How to use:</strong></p>
          <ol>
            <li>First create routes in both "Auto Find Path" and "Custom Path" modes</li>
            <li>Switch to Compare Mode to see a side-by-side comparison</li>
            <li>Review total distance, vehicle count, and individual vehicle paths for both solutions</li>
            <li>The comparison will highlight which solution is more efficient (with percentage difference)</li>
            <li>Click "Show Detailed Comparison" to see a segment-by-segment analysis</li>
            <li>You can view each vehicle's route details in both solutions</li>
          </ol>
          <p><strong>Key Features:</strong></p>
          <ul>
            <li><strong>Performance Analysis:</strong> See which solution has shorter total distance</li>
            <li><strong>Percentage Difference:</strong> Quantified performance gap between auto and manual solutions</li>
            <li><strong>Vehicle Allocation Comparison:</strong> Compare how many vehicles each solution requires</li>
            <li><strong>Path Visualization:</strong> See both solutions displayed on the map simultaneously</li>
          </ul>
          <p><strong>Optimization Tips:</strong></p>
          <ul>
            <li>Look for crossing paths in the less efficient solution - these often indicate optimization opportunities</li>
            <li>Review how points are distributed among vehicles in both solutions</li>
            <li>Pay attention to how the algorithm balances the load between vehicles</li>
            <li>Use insights from the comparison to improve your manual planning skills</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ModeHelpTooltip; 