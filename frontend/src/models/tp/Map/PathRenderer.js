import {
  AUTO_PATH_SOURCE,
  AUTO_PATH_LAYER,
  CUSTOM_PATH_SOURCE,
  CUSTOM_PATH_LAYER,
  POINTS_CIRCLE_LAYER
} from './constants';
import { safeSetSourceData } from './utils';
import { debug } from '../../../utils/debug';
import { pathToGeoJSON } from '../utils/mapUtils';

// Update auto path data
export const updateAutoPath = ({
  map,
  mapReady,
  sourcesReady,
  autoPath,
  locations,
  shouldShowAutoPath
}) => {
  debug('TP-PATH', 'Updating auto path', { 
    pathLength: autoPath?.length || 0,
    pathData: autoPath,
    locationsCount: locations?.length || 0
  });

  // Skip path rendering if neither real path nor locations for test path exist
  if ((!autoPath || autoPath.length === 0) && (!locations || locations.length < 2)) {
    debug('TP-PATH', 'No path data and insufficient locations for test path');
    try {
      if (map.getSource(AUTO_PATH_SOURCE)) {
        map.getSource(AUTO_PATH_SOURCE).setData({
          type: 'FeatureCollection',
          features: []
        });
      }
    } catch (err) {
      debug('TP-PATH', 'Error clearing auto path', err);
    }
    return;
  }

  if (!mapReady || !map.getSource(AUTO_PATH_SOURCE)) {
    debug('TP-PATH', 'Map or sources not ready, skipping update');
    return;
  }

  try {
    // Generate test path if no real path exists
    let testPath = autoPath;
    if ((!autoPath || autoPath.length === 0) && locations && locations.length >= 2) {
      // Create a simple test path connecting all locations
      testPath = locations.map(loc => loc.id);
      debug('TP-PATH', 'Generated test path from locations', testPath);
    }

    const pathData = pathToGeoJSON(testPath, locations);
    
    debug('TP-PATH', 'Generated path GeoJSON', {
      features: pathData.features.length,
      coordinates: pathData.features[0]?.geometry?.coordinates?.length || 0
    });

    if (pathData.features.length === 0) {
      debug('TP-PATH', 'Not enough valid coordinates to render path');
      return;
    }

    // Simple update without complex refresh logic
    map.getSource(AUTO_PATH_SOURCE).setData(pathData);
    debug('TP-PATH', 'Auto path updated successfully');

  } catch (err) {
    debug('TP-PATH', 'Error updating auto path', err);
  }
};

// Update custom path data
export const updateCustomPath = ({
  map,
  mapReady,
  sourcesReady,
  customPath,
  locations,
  shouldShowCustomPath
}) => {
  debug('TP-PATH', 'Updating custom path', { pathLength: customPath?.length || 0 });

  if (!customPath || customPath.length === 0) {
    debug('TP-PATH', 'Clearing custom path data');
    try {
      if (map.getSource(CUSTOM_PATH_SOURCE)) {
        map.getSource(CUSTOM_PATH_SOURCE).setData({
          type: 'FeatureCollection',
          features: []
        });
      }
    } catch (err) {
      debug('TP-PATH', 'Error clearing custom path', err);
    }
    return;
  }

  if (!mapReady || !map.getSource(CUSTOM_PATH_SOURCE)) {
    debug('TP-PATH', 'Map or sources not ready, skipping custom path update');
    return;
  }

  try {
    const pathData = pathToGeoJSON(customPath, locations);

    if (pathData.features.length === 0) {
      debug('TP-PATH', 'Not enough valid coordinates for custom path');
      return;
    }

    debug('TP-PATH', 'Updating custom path source', {
      features: pathData.features.length,
      coordinates: pathData.features[0]?.geometry?.coordinates?.length || 0
    });

    // Simple update without complex refresh logic
    map.getSource(CUSTOM_PATH_SOURCE).setData(pathData);
    debug('TP-PATH', 'Custom path updated successfully');

  } catch (err) {
    debug('TP-PATH', 'Error updating custom path', err);
  }
};

// Update points visibility
export const updatePointsVisibility = ({ map, showPoints }) => {
  try {
    if (map.getLayer(POINTS_CIRCLE_LAYER)) {
      map.setLayoutProperty(
        POINTS_CIRCLE_LAYER,
        'visibility',
        showPoints ? 'visible' : 'none'
      );
    }
  } catch (err) {
    debug('TP-PATH', 'Error updating points visibility', err);
  }
};

// Update path visibility
export const setPathVisibility = ({ map, pathType, visible }) => {
  try {
    if (!map || typeof map.getLayer !== 'function') {
      debug('TP-PATH', 'Map not ready for setPathVisibility');
      return;
    }
    
    const layerId = pathType === 'auto' ? AUTO_PATH_LAYER : CUSTOM_PATH_LAYER;
    if (map.getLayer(layerId)) {
      map.setLayoutProperty(layerId, 'visibility', visible ? 'visible' : 'none');
      debug('TP-PATH', `Set ${pathType} path visibility to ${visible}`);
    }
  } catch (err) {
    debug('TP-PATH', 'Error setting path visibility', err);
  }
};

// Clean up resources
export const cleanupPathRenderer = () => {
  debug('TP-PATH', 'Cleaning up path renderer');
  // Simple cleanup - no complex memory management
};