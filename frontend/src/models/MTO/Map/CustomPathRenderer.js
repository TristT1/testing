import { CUSTOM_PATH_SOURCE } from './constants';
import { safeSetSourceData } from './utils';
import { debug } from '../../../utils/debug';

// Simple GeoJSON conversion for custom paths
const pathToGeoJSON = (path, locations) => {
  if (!path || path.length === 0) {
    return { type: 'FeatureCollection', features: [] };
  }

  if (path.vehiclePaths) {
    // Multi-vehicle path
    return { 
      type: 'FeatureCollection', 
      features: path.vehiclePaths.map(vehicle => ({
        type: 'Feature',
        properties: { 
          color: vehicle.color || '#ff7f0e',
          vehicleId: vehicle.vehicle_id 
        },
        geometry: {
          type: 'LineString',
          coordinates: vehicle.path.map(point => [point.lng, point.lat])
        }
      }))
    };
  } else {
    // Single path
    const coordinates = path
      .map(id => locations.find(loc => loc.id === id))
      .filter(Boolean)
      .map(loc => [loc.lng, loc.lat]);
      
    return {
      type: 'FeatureCollection',
      features: [{
        type: 'Feature',
        properties: { color: '#ff7f0e' },
        geometry: { type: 'LineString', coordinates }
      }]
    };
  }
};

// Update custom path on map
export const updateCustomPath = ({
  map,
  mapReady,
  sourcesReady,
  customPath,
  locations,
  shouldShowCustomPath
}) => {
  debug('VRP-CUSTOM', 'Updating custom path', { 
    pathLength: Array.isArray(customPath) ? customPath.length : 0,
    hasVehiclePaths: Boolean(customPath?.vehiclePaths)
  });

  if (!map || !mapReady || !sourcesReady) {
    debug('VRP-CUSTOM', 'Map not ready');
    return;
  }

  if (!shouldShowCustomPath || !customPath || customPath.length === 0) {
    safeSetSourceData(map, mapReady, sourcesReady, CUSTOM_PATH_SOURCE, { type: 'FeatureCollection', features: [] });
    return;
  }

  try {
    const pathData = pathToGeoJSON(customPath, locations);
    safeSetSourceData(map, mapReady, sourcesReady, CUSTOM_PATH_SOURCE, pathData);
    debug('VRP-CUSTOM', 'Custom path updated successfully');
  } catch (error) {
    debug('VRP-CUSTOM', 'Error updating custom path', error);
  }
};