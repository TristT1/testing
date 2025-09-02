import React from 'react';
import { useTp } from './TpContext';

export const LocationCounter = () => {
  const { locations } = useTp();
  return (
    <div className="location-counter">
      Current Locations Count: {locations.length}
    </div>
  );
};

export const ModeDisplay = () => {
  const { currentMode } = useTp();
  return (
    <div className="mode-display">
      Current Mode: {currentMode}
    </div>
  );
};

export default { LocationCounter, ModeDisplay }; 