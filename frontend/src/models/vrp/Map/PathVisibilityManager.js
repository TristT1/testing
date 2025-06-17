import {
  AUTO_PATH_LAYER,
  CUSTOM_PATH_LAYER
} from './constants';

/**
 * Set path visibility for auto and custom paths
 */
export const setPathVisibility = (map, mapReady, showAutoPath, showCustomPath) => {
  if (!map || !mapReady) return;
  
  try {
    // Set visibility for auto path
    if (map.getLayer(AUTO_PATH_LAYER)) {
      const autoPathVisibility = showAutoPath ? 'visible' : 'none';
      map.setLayoutProperty(AUTO_PATH_LAYER, 'visibility', autoPathVisibility);
    }
    
    // Set visibility for custom path
    if (map.getLayer(CUSTOM_PATH_LAYER)) {
      const customPathVisibility = showCustomPath ? 'visible' : 'none';
      map.setLayoutProperty(CUSTOM_PATH_LAYER, 'visibility', customPathVisibility);
    }
  } catch (error) {
    console.error('Error setting path visibility:', error);
  }
}; 