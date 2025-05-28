/**
 * Path Manager
 * Handles path visibility, path calculation, and mode switching logic
 */

// Calculate which paths should be displayed based on current mode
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
  // Default shows no paths
  return {};
};

// Determine if auto path should be shown
export const shouldShowAutoPath = (currentMode) => {
  return currentMode === 'Auto Find Path' || currentMode === 'Comparison Mode';
};

// Determine if custom path should be shown
export const shouldShowCustomPath = (currentMode) => {
  return currentMode === 'Custom Path' || currentMode === 'Comparison Mode';
};

// Determine if distance labels should be shown
export const shouldShowDistanceLabels = (currentMode) => {
  return currentMode === 'Comparison Mode' || currentMode === 'Custom Path' || currentMode === 'Auto Find Path';
};

// Check if there are paths to display
export const hasPathsToShow = (shouldShowAutoPath, shouldShowCustomPath, autoPath, customPath) => {
  const hasAutoPaths = shouldShowAutoPath && autoPath && autoPath.length > 1;
  const hasCustomPaths = shouldShowCustomPath && customPath && customPath.length > 1;
  return { hasAutoPaths, hasCustomPaths };
};

// Get map container style class name
export const getMapContainerClassName = (currentMode, setupSubmode) => {
  let className = "map-container";
  
  // Only show crosshair cursor in "Setup Path Points" mode and "Map Point Marking" submode
  if (currentMode === 'Setup Path Points' && setupSubmode === 'Map Point Marking') {
    className += " map-point-mode";
  }
  
  // Add pointer cursor in custom path mode
  if (currentMode === 'Custom Path') {
    className += " map-custom-mode";
  }
  
  return className;
}; 