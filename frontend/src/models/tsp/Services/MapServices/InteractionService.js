/**
 * Interaction Service
 * Handles pure logic functionality and React hooks related to user interaction
 */

import { useState } from 'react';

/**
 * Hook for setting map point selection callback function
 * @returns {Object} Object containing setter and cleanup functions
 */
export const useMapPointSelect = () => {
  const [mapPointSelectCallback, setMapPointSelectCallback] = useState(null);
  
  // Set map point selection callback
  const setMapPointSelect = (callback) => {
    setMapPointSelectCallback(() => callback);
  };
  
  // Clear point selection callback
  const clearMapPointSelect = () => {
    setMapPointSelectCallback(null);
  };
  
  return {
    mapPointSelectCallback,
    setMapPointSelect,
    clearMapPointSelect
  };
};

/**
 * Check if current mode allows adding points by clicking on map
 * @param {string} currentMode - Current mode
 * @param {string} setupSubmode - Setup submode
 * @returns {boolean} Whether clicking to add points is allowed
 */
export const isMapClickAddPointEnabled = (currentMode, setupSubmode) => {
  return currentMode === 'Setup Points' && setupSubmode === 'Map Points';
};

/**
 * Check if current mode allows selecting existing points
 * @param {string} currentMode - Current mode
 * @returns {boolean} Whether point selection is allowed
 */
export const isPointSelectionEnabled = (currentMode) => {
  return currentMode === 'Custom Path';
}; 