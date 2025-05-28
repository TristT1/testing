import React from 'react';

const SetupActions = ({ exportLocationsToJson, locations, handleReset }) => {
  if (locations.length === 0) return null;
  
  return (
    <div className="setup-actions">
      <button 
        className="download-points-btn"
        onClick={() => exportLocationsToJson(locations)}
      >
        Download Points
      </button>
      <button 
        className="reset-btn"
        onClick={handleReset}
      >
        Reset All
      </button>
    </div>
  );
};

export default SetupActions; 