import {
  AUTO_PATH_SOURCE,
  AUTO_PATH_LAYER,
  CUSTOM_PATH_SOURCE,
  CUSTOM_PATH_LAYER,
  POINTS_CIRCLE_LAYER
} from './constants';
import { safeSetSourceData } from './utils';

// Update auto path data
export const updateAutoPath = ({
  map,
  mapReady,
  sourcesReady,
  autoPath,
  locations,
  shouldShowAutoPath,
  forceRefresh = true  // Default to force refresh to ensure update success
}) => {
  // Add detailed logging
  console.log("[PATH-RENDERER-DEBUG] updateAutoPath called:", {
    mapReady,
    sourcesReady,
    shouldShowAutoPath,
    autoPathType: typeof autoPath,
    autoPathIsArray: Array.isArray(autoPath),
    autoPathLength: Array.isArray(autoPath) ? autoPath.length : 0,
    autoPathData: Array.isArray(autoPath) ? autoPath.slice(0, 5) : 'Not an array',
    forceRefresh,
    renderTimestamp: Date.now()
  });

  if (!shouldShowAutoPath || !autoPath || autoPath.length < 2) {
    // If auto path should not be shown or path is incomplete, clear the path
    if (mapReady && sourcesReady) {
      console.log("[PATH-RENDERER-DEBUG] Clearing auto path data");
      safeSetSourceData(map, mapReady, sourcesReady, AUTO_PATH_SOURCE, {
        type: 'Feature',
        properties: { pathType: 'auto' },
        geometry: { type: 'LineString', coordinates: [] }
      });
    }
    return;
  }
  
  if (!map || !mapReady || !sourcesReady) {
    console.log('[PATH-RENDERER-DEBUG] Map or sources not ready yet, skipping update');
    return;
  }
  
  try {
    // Find coordinates for each point in the path
    const pathCoordinates = autoPath.map(id => {
      const location = locations.find(location => location.id === id);
      if (!location) {
        console.log(`[PATH-RENDERER-DEBUG] Could not find location for ID: ${id}`);
        return null;
      }
      return [location.longitude, location.latitude];
    }).filter(Boolean);
    
    console.log('[PATH-RENDERER-DEBUG] Generated coordinates:', {
      input: autoPath.length,
      output: pathCoordinates.length,
      firstCoords: pathCoordinates.length > 0 ? pathCoordinates.slice(0, 2) : []
    });
    
    if (pathCoordinates.length < 2) {
      console.log('[PATH-RENDERER-DEBUG] Not enough valid coordinates to render path');
      return;
    }
    
    // Create path data object
    const pathData = {
      type: 'Feature',
      properties: { 
        pathType: 'auto',
        timestamp: Date.now() // Add timestamp to track updates
      },
      geometry: { 
        type: 'LineString', 
        coordinates: pathCoordinates 
      }
    };
    
    // Always use force refresh for visualization paths
    if (forceRefresh) {
      console.log('[PATH-RENDERER-DEBUG] Using forced refresh to update path');
      
      // Remember if layer was visible
      let wasVisible = shouldShowAutoPath;
      if (map.getLayer(AUTO_PATH_LAYER)) {
        wasVisible = map.getLayoutProperty(AUTO_PATH_LAYER, 'visibility') === 'visible';
        // Remove existing layer
        map.removeLayer(AUTO_PATH_LAYER);
      }
      
      // Remove and recreate source
      if (map.getSource(AUTO_PATH_SOURCE)) {
        map.removeSource(AUTO_PATH_SOURCE);
      }
      
      // Recreate source
      map.addSource(AUTO_PATH_SOURCE, {
        type: 'geojson',
        data: pathData
      });
      
      // Recreate layer
      map.addLayer({
        id: AUTO_PATH_LAYER,
        type: 'line',
        source: AUTO_PATH_SOURCE,
        layout: {
          'line-join': 'round',
          'line-cap': 'round',
          'visibility': wasVisible ? 'visible' : 'none'
        },
        paint: {
          'line-color': '#2196F3', // Blue color
          'line-width': 4,
          'line-opacity': 0.8
        }
      }, POINTS_CIRCLE_LAYER); // Add BEFORE the points layer to ensure points are on top
      
      console.log('[PATH-RENDERER-DEBUG] Layer completely recreated');
      
      // Force a map repaint
      setTimeout(() => {
        if (map) {
          map.triggerRepaint();
          console.log('[PATH-RENDERER-DEBUG] Triggered map repaint');
        }
      }, 50);
    } else {
      // Standard update method - only used as fallback
      safeSetSourceData(map, mapReady, sourcesReady, AUTO_PATH_SOURCE, pathData);
    }
  } catch (err) {
    console.error("[PATH-RENDERER-DEBUG] Error updating auto path line data:", err);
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
  if (!shouldShowCustomPath || !customPath || customPath.length < 2) {
    // If custom path should not be shown or path is incomplete, clear the path
    if (mapReady && sourcesReady) {
      safeSetSourceData(map, mapReady, sourcesReady, CUSTOM_PATH_SOURCE, {
        type: 'Feature',
        properties: { pathType: 'custom' },
        geometry: { type: 'LineString', coordinates: [] }
      });
    }
    return;
  }
  
  if (!map || !mapReady || !sourcesReady) return;
  
  try {
    // Find coordinates for each point in the path
    const pathCoordinates = customPath.map(id => {
      const location = locations.find(location => location.id === id);
      return location ? [location.longitude, location.latitude] : null;
    }).filter(Boolean);
    
    if (pathCoordinates.length < 2) return;
    
    // Update custom path line data
    safeSetSourceData(map, mapReady, sourcesReady, CUSTOM_PATH_SOURCE, {
      type: 'Feature',
      properties: { pathType: 'custom' },
      geometry: { type: 'LineString', coordinates: pathCoordinates }
    });
  } catch (err) {
    console.error("Error updating custom path line data:", err);
  }
};

// Set path visibility
export const setPathVisibility = (map, mapReady, shouldShowAutoPath, shouldShowCustomPath) => {
  if (!map || !mapReady) return;
  
  try {
    // Set auto path line visibility
    map.setLayoutProperty(
      AUTO_PATH_LAYER,
      'visibility',
      shouldShowAutoPath ? 'visible' : 'none'
    );
    
    // Set custom path line visibility
    map.setLayoutProperty(
      CUSTOM_PATH_LAYER,
      'visibility',
      shouldShowCustomPath ? 'visible' : 'none'
    );
  } catch (err) {
    console.error("Error toggling layer visibility:", err);
  }
}; 