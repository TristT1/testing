// Setup operations utilities for SetupMode

import { v4 as uuidv4 } from 'uuid';

/**
 * Validate coordinates to ensure they're within proper range
 * @param {number} lat - Latitude value
 * @param {number} lng - Longitude value
 * @returns {boolean} - Whether coordinates are valid
 */
export const validateCoordinates = (lat, lng) => {
  return !isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
};

/**
 * Create a new location point with the given coordinates
 * @param {number} latitude - Latitude value
 * @param {number} longitude - Longitude value
 * @param {number} index - Index for naming (e.g., "1", "2", etc.)
 * @param {string} type - Location type 
 * @returns {Object} - New location object
 */
export const createLocationPoint = (latitude, longitude, index, type = 'NORMAL') => {
  return {
    id: uuidv4(),
    name: `${index}`,
    latitude,
    longitude,
    type
  };
};

/**
 * Reset setup data
 * @param {Function} setLocations - Function to set locations
 * @param {Function} setStartId - Function to set start ID
 * @param {Function} setPath - Function to set path
 * @param {Object} currentModeRef - Reference to current mode
 * @param {Function} isSetupMode - Function to check if in setup mode
 */
export const resetSetupData = (setLocations, setStartId, setPath, currentModeRef, isSetupMode) => {
  // Clear location points
  setLocations([]);
  // Clear start point
  setStartId('');
  // Clear all paths
  if (setPath && currentModeRef && isSetupMode(currentModeRef.current)) {
    setPath([]);
  }
}; 