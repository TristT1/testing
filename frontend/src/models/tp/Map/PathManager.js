/**
 * Path Manager
 * Handles path visibility, path calculation, and mode switching logic
 */

// Calculate which paths should be displayed based on current mode
export const getVisiblePaths = (currentMode, autoPath, customPath) => {
  if (currentMode === 'Compare Paths') {
    // Compare mode shows both paths
    return {
      auto: autoPath,
      custom: customPath
    };
  } else if (currentMode === 'Auto Path') {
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
  // Default: no paths shown
  return {};
};

// Determine if auto path should be displayed
export const shouldShowAutoPath = (currentMode) => {
  return currentMode === 'Auto Path' || currentMode === 'Compare Paths';
};

// Determine if custom path should be displayed
export const shouldShowCustomPath = (currentMode) => {
  return currentMode === 'Custom Path' || currentMode === 'Compare Paths';
};

// Determine if distance labels should be displayed
export const shouldShowDistanceLabels = (currentMode) => {
  return currentMode === 'Compare Paths' || currentMode === 'Custom Path' || currentMode === 'Auto Path';
};

// Check if there are path data to display
export const hasPathsToShow = (shouldShowAutoPath, shouldShowCustomPath, autoPath, customPath) => {
  const hasAutoPaths = shouldShowAutoPath && autoPath && autoPath.length > 1;
  const hasCustomPaths = shouldShowCustomPath && customPath && customPath.length > 1;
  return { hasAutoPaths, hasCustomPaths };
};

// Get the style class name for the map container
export const getMapContainerClassName = (currentMode, setupSubmode) => {
  let className = "map-container";
  
  // Only show crosshair cursor in "Setup Points" mode's "Map Points" submode
  if (currentMode === 'Setup Points' && setupSubmode === 'Map Points') {
    className += " map-point-mode";
  }
  
  // Add pointer cursor in custom path mode
  if (currentMode === 'Custom Path') {
    className += " map-custom-mode";
  }
  
  return className;
}; 