import { AUTO_PATH_SOURCE } from './constants';
import { safeSetSourceData } from './utils';

import { smartRefreshManager } from '../utils/smartRefresh';

/**
 * Update auto path data on the map
 */
export const updateAutoPath = ({
  map,
  mapReady,
  sourcesReady,
  autoPath,
  locations,
  shouldShowAutoPath,
  forceRefresh = false
}) => {
  // Debug logging for auto path update
  console.log('updateAutoPath called', {
    pathLength: Array.isArray(autoPath) ? autoPath.length : 0,
    hasVehiclePaths: Boolean(autoPath?.vehiclePaths),
    forceRefresh
  });

  // Smart refresh decision
  const refreshDecision = smartRefreshManager.shouldRefreshPath(
    'auto', 
    autoPath, 
    locations,
    { shouldShow: shouldShowAutoPath }
  );

  if (!shouldShowAutoPath || !autoPath) {
    // If auto path should not be shown or path is empty, clear the path
    if (mapReady && sourcesReady) {
      const emptyGeoJSON = {
        type: 'FeatureCollection',
        features: [],
        properties: { pathType: 'auto' }
      };
      safeSetSourceData(map, mapReady, sourcesReady, AUTO_PATH_SOURCE, emptyGeoJSON);
    }

    return;
  }
  
  if (!map || !mapReady || !sourcesReady) {
    return;
  }

  // Skip update if data hasn't changed and we have cached data
  if (!forceRefresh && !refreshDecision.needsRefresh && refreshDecision.useCache) {

    const cachedData = refreshDecision.cachedGeoJSON;
    safeSetSourceData(map, mapReady, sourcesReady, AUTO_PATH_SOURCE, cachedData);

    return;
  }
  
  try {
    // Ensure correct data structure for multi-vehicle paths
    let pathDataForConversion = autoPath;
    if (Array.isArray(autoPath) && autoPath.vehiclePaths) {
      // If it's an array with vehiclePaths property, use it as an object
      pathDataForConversion = {
        vehiclePaths: autoPath.vehiclePaths,
        path: autoPath
      };
    }
    
    // Use smart refresh manager to convert path to GeoJSON with caching
    const pathData = smartRefreshManager.pathToGeoJSON(
      pathDataForConversion, 
      locations, 
      'auto', 
      refreshDecision.dataHash
    );

    if (pathData.features.length === 0) {
      return;
    }
    
    // Update auto path data
    safeSetSourceData(map, mapReady, sourcesReady, AUTO_PATH_SOURCE, pathData);

  } catch (err) {

  }

};

// Multi-vehicle and single-vehicle auto path rendering is now handled 
// by the smartRefreshManager.pathToGeoJSON method for better performance
// and caching capabilities. 