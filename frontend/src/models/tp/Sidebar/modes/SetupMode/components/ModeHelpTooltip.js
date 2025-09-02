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
          <p><strong>Description:</strong> In this mode, you set up the location points for the Transportation Problem by uploading a CSV file.</p>
          <p><strong>How to use:</strong></p>
          <ol>
            <li>Prepare a CSV file with your Transportation Problem data in the format: Number,Type,Quantity,Address,Latitude,Longitude</li>
            <li>Click the "Upload CSV File" button to select your file</li>
            <li>The system will automatically import and display your supply and demand points</li>
            <li>Review the imported points in the list below</li>
            <li>You can delete individual points using the "×" button if needed</li>
            <li>Use "Download Points" to save your current points</li>
            <li>Use "Reset" to clear all points and start over</li>
          </ol>
          <p><strong>CSV File Format:</strong></p>
          <ul>
            <li><strong>Header (optional):</strong> Number,Type,Quantity,Address,Latitude,Longitude</li>
            <li><strong>Number:</strong> Sequential number for the location</li>
            <li><strong>Type:</strong> Either "Supply" or "Demand"</li>
            <li><strong>Quantity:</strong> Supply capacity or demand requirement</li>
            <li><strong>Address:</strong> Location description/address</li>
            <li><strong>Latitude/Longitude:</strong> Geographic coordinates</li>
            <li><strong>Example:</strong> 1,Supply,200,500 Loring St,-37.833,144.915</li>
          </ul>
          <p><strong>Important Notes:</strong></p>
          <ul>
            <li>Latitude must be between -90 and 90 degrees</li>
            <li>Longitude must be between -180 and 180 degrees</li>
            <li>Quantity must be a positive number</li>
            <li>Type must be exactly "Supply" or "Demand" (case insensitive)</li>
            <li>Invalid rows will be skipped with a warning in the console</li>
            <li>You need both supply and demand points to solve a Transportation Problem</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ModeHelpTooltip; 