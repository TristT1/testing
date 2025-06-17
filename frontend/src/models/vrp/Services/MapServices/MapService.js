/**
 * Map Service
 * Handles pure logic functionality related to map display and path visualization
 */

/**
 * Calculate which paths should be displayed based on current mode
 * @param {string} currentMode - Current mode
 * @param {Array} autoPath - Auto path array
 * @param {Array} customPath - Custom path array
 * @returns {Object} Object containing paths that should be displayed
 */
export const getVisiblePaths = (currentMode, autoPath, customPath) => {
  if (currentMode === 'Comparison Mode') {
    // Comparison mode shows both paths
    return {
      auto: autoPath,
      custom: customPath
    };
  } else if (currentMode === 'Auto Find Path') {
    // Auto mode only shows auto path
    return {
      auto: autoPath
    };
  } else if (currentMode === 'Custom Path') {
    // Custom mode only shows custom path
    return {
      custom: customPath
    };
  }
  // Default: don't show any paths
  return {};
};

/**
 * Determine if auto path should be displayed
 * @param {string} currentMode - Current mode
 * @returns {boolean} Whether to show auto path
 */
export const shouldShowAutoPath = (currentMode) => {
  return currentMode === 'Auto Find Path' || currentMode === 'Comparison Mode';
};

/**
 * Determine if custom path should be displayed
 * @param {string} currentMode - Current mode
 * @returns {boolean} Whether to show custom path
 */
export const shouldShowCustomPath = (currentMode) => {
  return currentMode === 'Custom Path' || currentMode === 'Comparison Mode';
};

/**
 * Determine if unfinished path should be displayed
 * @param {string} currentMode - Current mode
 * @returns {boolean} Whether to show unfinished path
 */
export const shouldShowUnfinishedPath = (currentMode) => {
  // Only show unfinished path in Custom Path mode
  return currentMode === 'Custom Path';
};

/**
 * Determine if distance labels should be displayed
 * @param {string} currentMode - Current mode
 * @returns {boolean} Whether to show distance labels
 */
export const shouldShowDistanceLabels = (currentMode) => {
  // Show distance labels in specific modes
  return currentMode === 'Auto Find Path' || 
         currentMode === 'Custom Path' || 
         currentMode === 'Comparison Mode';
};

/**
 * Check if there is path data to display
 * @param {boolean} shouldShowAutoPath - Whether to show auto path
 * @param {boolean} shouldShowCustomPath - Whether to show custom path
 * @param {Array} autoPath - Auto path array
 * @param {Array} customPath - Custom path array
 * @returns {Object} Object containing path display states
 */
export const hasPathsToShow = (shouldShowAutoPath, shouldShowCustomPath, autoPath, customPath) => {
  const hasAutoPaths = shouldShowAutoPath && autoPath && autoPath.length > 1;
  const hasCustomPaths = shouldShowCustomPath && customPath && customPath.length > 1;
  return { hasAutoPaths, hasCustomPaths };
};

/**
 * Get map container style class name
 * @param {string} currentMode - Current mode
 * @param {string} setupSubmode - Setup submode
 * @returns {string} Map container CSS class name
 */
export const getMapContainerClassName = (currentMode, setupSubmode) => {
  let className = "map-container";
  
  // Only show crosshair cursor in "Setup Path Points" mode's "Map Point Marking" submode
  if (currentMode === 'Setup Path Points' && setupSubmode === 'Map Point Marking') {
    className += " map-point-mode";
  }
  
  // Add pointer cursor in custom path mode
  if (currentMode === 'Custom Path') {
    className += " map-custom-mode";
  }
  
  return className;
};

/**
 * Determine if map click should add point
 * @param {string} currentMode - Current mode
 * @param {string} setupSubmode - Setup submode
 * @returns {boolean} Whether map click should add point
 */
export const isMapClickAddPointEnabled = (currentMode, setupSubmode) => {
  return currentMode === 'Setup Path Points' && setupSubmode === 'Map Point Marking';
};

/**
 * Determine if point selection is enabled
 * @param {string} currentMode - Current mode
 * @returns {boolean} Whether point selection is enabled
 */
export const isPointSelectionEnabled = (currentMode) => {
  return currentMode === 'Custom Path';
}; 