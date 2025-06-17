/**
 * Map Interaction Manager
 * Handles map point selection, clicks, and other user interactions
 */

// Set map point selection callback function - returns a setter function and cleanup function
export const useMapPointSelect = (setMapPointSelectCallback) => {
  // Set map point selection callback
  const setMapPointSelect = (callback) => {
    setMapPointSelectCallback(() => callback);
  };
  
  // Clear point selection callback
  const clearMapPointSelect = () => {
    setMapPointSelectCallback(null);
  };
  
  return {
    setMapPointSelect,
    clearMapPointSelect
  };
};

// Check if current mode allows map click to add points
export const isMapClickAddPointEnabled = (currentMode, setupSubmode) => {
  return currentMode === 'Setup Path Points' && setupSubmode === 'Map Point Marking';
};

// Check if current mode allows selecting existing points
export const isPointSelectionEnabled = (currentMode) => {
  return currentMode === 'Custom Path';
}; 