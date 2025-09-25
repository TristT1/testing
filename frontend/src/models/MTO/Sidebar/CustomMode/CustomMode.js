import React, { useState, useEffect, useMemo } from 'react';
import { useMto } from '../../context/MtoContext';
import LocationList from '../LocationList';
import '../styles/modes/customMode.css';
import { 
  isCustomMode
} from '../../Services';

// Import sub-components
import ModeHelpTooltip from './ModeHelpTooltip';

// Vehicle path hooks removed - simplified custom mode

/**
 * Custom Mode Component for Multi-modal Transport Optimization
 * Vehicle Paths component removed as requested
 */
export default function CustomMode({ 
  locations, 
  startId, 
  setLocations, 
  setStartId, 
  setPath,
  path = [], 
  setMapPointSelect,
  currentModeRef      
}) {
  // Help tooltip state
  const [showHelp, setShowHelp] = useState(false);
  
  // Toggle help visibility
  const toggleHelp = () => setShowHelp(!showHelp);
  
  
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
        <p>Create custom paths manually by selecting points and building routes.</p>
      </div>
      
      {/* Help tooltip */}
      {showHelp && <ModeHelpTooltip onClose={() => setShowHelp(false)} />}
      
      {/* Use updated LocationList, support vehicle count setting */}
      <LocationList 
        locations={locations}
        startId={startId}
        mode="Custom Path"
        readOnly={false}
        showActions={true}
        allowDelete={false}
        allowSetStart={true}
        onLocationChange={setLocations}
        onStartIdChange={setStartId}
        showVehicleCount={false}
        showMaxCapacity={false}
      />
      
      {locations.length === 0 && (
        <div className="no-locations-message">
          <p>Please add location points first.</p>
        </div>
      )}
    </div>
  );
} 