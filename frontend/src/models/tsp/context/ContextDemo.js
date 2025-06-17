import React from 'react';
import { useTsp } from './TspContext';


export const LocationCounter = () => {
  const { locations } = useTsp();
  return (
    <div className="location-counter">
      Current Locations Count: {locations.length}
    </div>
  );
};

export const ModeDisplay = () => {
  const { currentMode } = useTsp();
  return (
    <div className="mode-display">
      Current Mode: {currentMode}
    </div>
  );
};

export default { LocationCounter, ModeDisplay }; 