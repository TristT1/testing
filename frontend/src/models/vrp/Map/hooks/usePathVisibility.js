// DEPRECATED: This hook is deprecated and causes duplicate rendering issues
// Use useUnifiedPathManager instead
//
// This file is kept for backward compatibility but should not be used in new code

import { useEffect } from 'react';
import { updateAutoPath } from '../AutoPathRenderer';
import { updateUnfinishedPath } from '../UnfinishedPathRenderer';
import { 
  AUTO_PATH_LAYER, 
  CUSTOM_PATH_LAYER,
  UNFINISHED_PATH_LAYER,
  DISTANCE_LABELS_LAYER,
  POINTS_CIRCLE_LAYER,
  POINTS_SYMBOL_LAYER
} from '../constants';

/**
 * @deprecated Use useUnifiedPathManager instead
 * Custom hook to manage path visibility
 * Updates layers visibility and path data
 * 
 * WARNING: This hook causes performance issues due to duplicate rendering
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
  console.warn('[DEPRECATED] usePathVisibility is deprecated due to duplicate rendering issues. Use useUnifiedPathManager instead.');
  // Update all path visibility based on mode
  useEffect(() => {
    if (!map.current || !mapReady) return;

    // Toggle auto path visibility
    if (map.current.getLayer(AUTO_PATH_LAYER)) {
      map.current.setLayoutProperty(
        AUTO_PATH_LAYER,
        'visibility',
        showAutoPath ? 'visible' : 'none'
      );
    }

    // Custom path layer is no longer used
    if (map.current.getLayer(CUSTOM_PATH_LAYER)) {
      map.current.setLayoutProperty(
        CUSTOM_PATH_LAYER,
        'visibility',
        'none' // Always hidden as we now use the unfinished path renderer uniformly
      );
    }
    
    // Update unfinished path layer visibility - now handles both complete and incomplete states
    if (map.current.getLayer(UNFINISHED_PATH_LAYER)) {
      map.current.setLayoutProperty(
        UNFINISHED_PATH_LAYER,
        'visibility',
        (showUnfinishedPath && !pathComplete) || (showCustomPath && pathComplete) ? 'visible' : 'none'
      );
    }

    // Toggle distance labels visibility
    if (map.current.getLayer(DISTANCE_LABELS_LAYER)) {
      map.current.setLayoutProperty(
        DISTANCE_LABELS_LAYER,
        'visibility',
        showDistanceLabels ? 'visible' : 'none'
      );
    }

    // Ensure location layers are visible (backup for deprecated hook)
    if (map.current.getLayer(POINTS_CIRCLE_LAYER)) {
      map.current.setLayoutProperty(POINTS_CIRCLE_LAYER, 'visibility', 'visible');
    }
    if (map.current.getLayer(POINTS_SYMBOL_LAYER)) {
      map.current.setLayoutProperty(POINTS_SYMBOL_LAYER, 'visibility', 'visible');
    }
  }, [map, mapReady, showAutoPath, showCustomPath, showUnfinishedPath, showDistanceLabels, pathComplete]);

  // Update auto path data
  useEffect(() => {
    if (!map.current || !mapReady || !sourcesReadyRef.current) return;
    if (!paths || !paths.auto) return;

    updateAutoPath({
      map: map.current,
      mapReady,
      sourcesReady: sourcesReadyRef.current,
      autoPath: paths.auto,
      locations,
      shouldShowAutoPath: showAutoPath
    });
  }, [map, mapReady, sourcesReadyRef, showAutoPath, paths.auto, locations]);

  // Remove custom path update effect
  
  // Unified path data update - handles both complete and incomplete states
  useEffect(() => {
    if (!map.current || !mapReady || !sourcesReadyRef.current) return;
    if (!vehiclePaths) return;
    
    // Determine whether to show path based on different states
    const shouldShowPath = pathComplete ? showCustomPath : showUnfinishedPath;
    
    updateUnfinishedPath({
      map: map.current,
      mapReady,
      sourcesReady: sourcesReadyRef.current,
      vehiclePaths,
      locations,
      selectedVehicleIndex,
      shouldShowUnfinishedPath: shouldShowPath,
      pathComplete: pathComplete // Pass path completion status
    });
  }, [map, mapReady, sourcesReadyRef, showUnfinishedPath, showCustomPath, vehiclePaths, locations, selectedVehicleIndex, pathComplete]);
}; 