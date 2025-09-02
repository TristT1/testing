// DEPRECATED: This file has been replaced by useUnifiedPathManager.js
// 
// This hook caused duplicate rendering issues:
// 1. Multiple useEffect calls for the same updateAutoPath function
// 2. Conflicting logic with usePathEffects.js
// 3. Custom path layer being hidden while still being updated
//
// Migration path:
// Replace usePathVisibility + usePathEffects with useUnifiedPathManager
//
// DO NOT USE THIS FILE - It's kept for reference only

import { useEffect } from 'react';
import { updateAutoPath } from '../AutoPathRenderer';
import { updateUnfinishedPath } from '../UnfinishedPathRenderer';
import { 
  AUTO_PATH_LAYER, 
  CUSTOM_PATH_LAYER,
  UNFINISHED_PATH_LAYER,
  DISTANCE_LABELS_LAYER 
} from '../constants';

/**
 * @deprecated Use useUnifiedPathManager instead
 * This hook caused duplicate rendering and performance issues
 */
export const usePathVisibility = ({
  map, 
  mapReady, 
  sourcesReadyRef,
  showAutoPath, 
  showCustomPath,
  showUnfinishedPath,
  showDistanceLabels,
  paths,
  locations,
  vehiclePaths,
  selectedVehicleIndex,
  pathComplete = false
}) => {
  console.warn('[DEPRECATED] usePathVisibility is deprecated. Use useUnifiedPathManager instead.');
  
  // Legacy implementation kept for emergency fallback
  // ... (original implementation would go here)
};
