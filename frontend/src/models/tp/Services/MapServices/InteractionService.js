/**
 * Interaction Service
 * Handles pure logic functionality and React hooks related to user interaction
 */
import { useState } from 'react';

// Map click handler
export const useMapPointSelect = () => {
  const [mapPointSelectCallback, setMapPointSelectCallback] = useState(null);
  const setMapPointSelect = (callback) => setMapPointSelectCallback(() => callback);
  const clearMapPointSelect = () => setMapPointSelectCallback(null);
  return { mapPointSelectCallback, setMapPointSelect, clearMapPointSelect };
};

// Allow adding points in custom mode
export const isMapClickAddPointEnabled = (currentMode) => currentMode === 'Custom Path';

// Can select existing points too
export const isPointSelectionEnabled = (currentMode) => currentMode === 'Custom Path';
