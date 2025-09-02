import { CUSTOM_PATH_SOURCE } from './constants';
import { safeSetSourceData } from './utils';

import { smartRefreshManager } from '../utils/smartRefresh';

/**
 * Update custom path on map
 * @param {Object} map - Mapbox map instance
 * @param {boolean} mapReady - Whether map is ready
 * @param {boolean} sourcesReady - Whether sources are ready
 * @param {Array|Object} customPath - Custom path data
 * @param {Array} locations - Array of location points
 * @param {Array} vehiclePaths - Array of vehicle path objects (for multi-vehicle display)
 * @param {number} selectedVehicleIndex - Currently selected vehicle index (for highlighting)
 * @param {number} customVehicleCount - Optional number of vehicles for custom path (default: 2)
 */
export const updateCustomPath = (
  map, 
  mapReady, 
  sourcesReady, 
  customPath, 
  locations, 
  vehiclePaths = null,
  selectedVehicleIndex = null,
  customVehicleCount = 2,
  forceRefresh = false
) => {
  // Debug logging for custom path update
  console.log('updateCustomPath called', {
    selectedVehicle: selectedVehicleIndex,
    customVehicleCount,
    forceRefresh
  });

  if (!map || !mapReady || !sourcesReady) {
    return;
  }
  
  // Skip if no path or locations
  if (!customPath || !locations || locations.length === 0) {

    const emptyGeoJSON = {
      type: 'FeatureCollection',
      features: [],
      properties: { pathType: 'custom' }
    };
    safeSetSourceData(map, mapReady, sourcesReady, CUSTOM_PATH_SOURCE, emptyGeoJSON);

    return;
  }

  // Smart refresh decision - include vehicle and selection info
  const refreshOptions = {
    vehiclePaths,
    selectedVehicleIndex,
    customVehicleCount
  };
  
  const refreshDecision = smartRefreshManager.shouldRefreshPath(
    'custom', 
    customPath, 
    locations, 
    refreshOptions
  );

  // Skip update if data hasn't changed and we have cached data
  if (!forceRefresh && !refreshDecision.needsRefresh && refreshDecision.useCache) {

    const cachedData = refreshDecision.cachedGeoJSON;
    safeSetSourceData(map, mapReady, sourcesReady, CUSTOM_PATH_SOURCE, cachedData);

    return;
  }

  try {
    let pathData;
    
    // Handle different custom path formats
    if (customPath.type === 'FeatureCollection') {
      // Already GeoJSON format
      pathData = customPath;

    } else {
      // Use smart refresh manager to convert path to GeoJSON with caching
      const effectiveCustomPath = vehiclePaths ? { vehiclePaths } : customPath;
      pathData = smartRefreshManager.pathToGeoJSON(
        effectiveCustomPath, 
        locations, 
        'custom', 
        refreshDecision.dataHash,
        refreshOptions
      );
    }
    
    // Filter out selected vehicle if editing
    if (selectedVehicleIndex !== null && pathData.features) {
      pathData = {
        ...pathData,
        features: pathData.features.filter(feature => {
          const vehicleId = feature.properties?.vehicle_id;
          return vehicleId !== (selectedVehicleIndex + 1);
        })
      };

    }

    // Update custom path data
    safeSetSourceData(map, mapReady, sourcesReady, CUSTOM_PATH_SOURCE, pathData);

  } catch (err) {

  }

};

// All custom path rendering logic (multi-vehicle, single-vehicle, GeoJSON) 
// is now handled by the smartRefreshManager.pathToGeoJSON method for better 
// performance, caching, and unified data processing. 