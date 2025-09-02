// DEPRECATED: This hook is deprecated and causes duplicate rendering issues
// Use useUnifiedPathManager instead
//
// This file is kept for backward compatibility but should not be used in new code

import { useEffect } from 'react';
import { updateLocations } from '../MapMarkers';
import { updateAutoPath } from '../AutoPathRenderer';
import { updateCustomPath } from '../CustomPathRenderer';
import { updateDistanceLabels } from '../DistanceLabels';

/**
 * @deprecated Use useUnifiedPathManager instead
 * Custom hook to manage path-related effects
 * Handles updating map elements like locations, paths, and distance labels
 * when dependencies change
 * 
 * WARNING: This hook causes performance issues due to duplicate rendering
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
  console.warn('[DEPRECATED] usePathEffects is deprecated due to duplicate rendering issues. Use useUnifiedPathManager instead.');
  // Update location points effect
  useEffect(() => {
    if (!isMountedRef.current) return;
    
    updateLocations({
      map: map.current,
      mapReady,
      sourcesReady: sourcesReadyRef.current,
      locations,
      startId
    });
  }, [locations, startId, mapReady, map, sourcesReadyRef, isMountedRef]);

  // Update auto path effect
  useEffect(() => {
    if (!isMountedRef.current) return;

    updateAutoPath({
      map: map.current,
      mapReady,
      sourcesReady: sourcesReadyRef.current,
      autoPath,
      locations,
      shouldShowAutoPath: showAutoPath
    });
  }, [autoPath, locations, mapReady, showAutoPath, map, sourcesReadyRef, isMountedRef]);

  // Update custom path effect
  useEffect(() => {
    if (!isMountedRef.current) return;
    
    // Get vehiclePaths from custom path if they exist
    const vehiclePaths = customPath?.vehiclePaths || null;
    
    // Get vehicle count information from custom path if available
    const pathVehicleCount = customPath && customPath.customVehicleCount ? 
      customPath.customVehicleCount : customVehicleCount;

    // Call updateCustomPath with the new function signature
    updateCustomPath(
      map.current,
      mapReady,
      sourcesReadyRef.current,
      customPath,
      locations,
      vehiclePaths,
      null, // selectedVehicleIndex
      pathVehicleCount // Pass vehicle count
    );
  }, [customPath, locations, mapReady, showCustomPath, map, sourcesReadyRef, isMountedRef, customVehicleCount]);

  // Unified distance labels update effect (avoid duplicate calls)
  useEffect(() => {
    if (!isMountedRef.current) return;
    
    // Extract vehiclePaths for distance label generation
    const customVehiclePaths = customPath?.vehiclePaths || null;
    
    // Only update when distance labels need to be shown
    if (showDistanceLabels) {
      updateDistanceLabels({
        map: map.current,
        mapReady,
        sourcesReady: sourcesReadyRef.current,
        shouldShowDistanceLabels: showDistanceLabels,
        shouldShowAutoPath: showAutoPath,
        shouldShowCustomPath: showCustomPath,
        autoPath,
        customPath,
        locations,
        vehiclePaths: customVehiclePaths // Pass custom path's vehiclePaths
      });
    }
  }, [autoPath, customPath, locations, mapReady, showAutoPath, showCustomPath, showDistanceLabels, map, sourcesReadyRef, isMountedRef]);
}; 