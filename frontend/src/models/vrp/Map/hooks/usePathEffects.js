import { useEffect } from 'react';
import { updateLocations } from '../MapMarkers';
import { updateAutoPath } from '../AutoPathRenderer';
import { updateCustomPath } from '../CustomPathRenderer';
import { updateDistanceLabels } from '../DistanceLabels';
import { getVehiclePathsFromCustomPath } from '../VehiclePathUtils';

/**
 * Custom hook to manage path-related effects
 * Handles updating map elements like locations, paths, and distance labels
 * when dependencies change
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
    
    console.log(`[DEBUG-VRP] Updating auto path:`, {
      autoPath: autoPath ? 
        (Array.isArray(autoPath) ? 
          `Array length:${autoPath.length}, has vehiclePaths:${Boolean(autoPath.vehiclePaths)}` : 
          typeof autoPath) : 
        'null',
      hasVehiclePaths: Boolean(autoPath && autoPath.vehiclePaths),
      vehiclePathsLength: autoPath && autoPath.vehiclePaths ? autoPath.vehiclePaths.length : 0,
      isVrp: autoPath && autoPath.vehiclePaths && autoPath.vehiclePaths.length > 1
    });
    
    // Ensure proper handling even when autoPath is empty but has vehiclePaths
    if (autoPath && autoPath.vehiclePaths && autoPath.vehiclePaths.length > 0) {
      console.log('[DEBUG-VRP] Found multi-vehicle path data:', autoPath.vehiclePaths.length);
    }
    
    updateAutoPath({
      map: map.current,
      mapReady,
      sourcesReady: sourcesReadyRef.current,
      autoPath,
      locations,
      shouldShowAutoPath: showAutoPath
    });
    
    // Extract vehiclePaths for distance label generation
    const vehiclePaths = autoPath && autoPath.vehiclePaths ? autoPath.vehiclePaths : null;
    
    // Update distance labels (only when needed)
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
        vehiclePaths
      });
    }
  }, [autoPath, locations, mapReady, showAutoPath, showCustomPath, showDistanceLabels, map, sourcesReadyRef, isMountedRef]);

  // Update custom path effect
  useEffect(() => {
    if (!isMountedRef.current) return;
    
    // Get vehiclePaths from custom path if they exist
    const vehiclePaths = getVehiclePathsFromCustomPath(customPath);
    
    // Get vehicle count information from custom path if available
    const pathVehicleCount = customPath && customPath.customVehicleCount ? 
      customPath.customVehicleCount : customVehicleCount;
    
    console.log('[DEBUG-VRP] Updating custom path:', { 
      customVehicleCount: customVehicleCount,
      pathVehicleCount: pathVehicleCount,
      hasVehiclePaths: Boolean(vehiclePaths && vehiclePaths.length > 0),
      pathType: customPath ? (Array.isArray(customPath) ? 'Array' : typeof customPath) : 'null'
    });
    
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
    
    // Ensure distance labels are also displayed for custom paths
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
        vehiclePaths
      });
    }
  }, [autoPath, customPath, locations, mapReady, showAutoPath, showCustomPath, showDistanceLabels, map, sourcesReadyRef, isMountedRef, customVehicleCount]);
}; 