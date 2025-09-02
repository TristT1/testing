import React, { useState } from 'react';
import LocationList from '../../LocationList';
import { useTp } from '../../../context/TpContext';

/**
 * Custom Mode component for TP - simplified version
 */
export default function CustomMode() {
  const { 
    locations, 
    setLocations
  } = useTp();
  
  const [showHelp, setShowHelp] = useState(false);
  
  const toggleHelp = () => {
    setShowHelp(!showHelp);
  };
  
  return (
    <div className="custom-mode-container">
      <div className="mode-description">
        <div className="mode-title-container">
          <h3>Custom Path</h3>
          <button 
            className="mode-help-button"
            onClick={toggleHelp}
            title="Help for Custom Path mode"
          >
            ?
          </button>
        </div>
        <p>You can manually define the order of visiting location points.</p>
      </div>
      
      {/* Help tooltip */}
      {showHelp && (
        <div className="mode-help-overlay">
          <div className="mode-help-content">
            <h4>Custom Path Mode Help</h4>
            <button className="close-button" onClick={() => setShowHelp(false)}>×</button>
            <div className="help-text">
              <p>This mode allows you to manually create custom paths.</p>
            </div>
          </div>
        </div>
      )}
      
      <LocationList 
        locations={locations}
        mode="Custom Path"
        readOnly={false}
        showActions={true}
        allowDelete={false}
        onLocationChange={setLocations}
      />
      
      {locations.length > 0 ? (
        <div className="custom-path-builder">
          <h4>Custom Path Builder</h4>
          <p>Please select location points in order by clicking on them in the map or list.</p>
          
          <div className="path-actions">
            <button className="confirm-btn">
              Confirm Path
            </button>
            
            <button className="reset-btn">
              Reset Path
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}