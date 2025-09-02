// DEPRECATED: This file has been replaced by useUnifiedPathManager.js
//
// This hook caused duplicate rendering issues:
// 1. Overlapping functionality with usePathVisibility.js
// 2. Multiple useEffect calls updating the same map layers
// 3. Inconsistent dependency management
//
// Migration path:
// Replace usePathVisibility + usePathEffects with useUnifiedPathManager
//
// DO NOT USE THIS FILE - It's kept for reference only

import { useEffect } from 'react';
import { updateLocations } from '../MapMarkers';
import { updateAutoPath } from '../AutoPathRenderer';
import { updateCustomPath } from '../CustomPathRenderer';
import { updateDistanceLabels } from '../DistanceLabels';

/**
 * @deprecated Use useUnifiedPathManager instead
 * This hook caused duplicate rendering and performance issues
 */
export const usePathEffects = ({
  map,
  mapReady,
  sourcesReadyRef,
  isMountedRef,
  locations,
  startId,
  autoPath,
  customPath,
  showAutoPath,
  showCustomPath,
  showDistanceLabels,
  customVehicleCount = 2
}) => {
  console.warn('[DEPRECATED] usePathEffects is deprecated. Use useUnifiedPathManager instead.');
  
  // Legacy implementation kept for emergency fallback
  // ... (original implementation would go here)
};
