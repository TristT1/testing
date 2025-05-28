import mapboxgl from 'mapbox-gl';
import {
  MAPBOX_STYLE,
  MELBOURNE_COORDINATES,
  MARKER_COLORS,
  POINTS_SOURCE,
  POINTS_CIRCLE_LAYER,
  POINTS_SYMBOL_LAYER,
  AUTO_PATH_SOURCE,
  AUTO_PATH_LAYER,
  CUSTOM_PATH_SOURCE,
  CUSTOM_PATH_LAYER,
  DISTANCE_LABELS_SOURCE,
  DISTANCE_LABELS_LAYER,
  PATH_STYLES
} from './constants';
import { LocationType } from '../Sidebar/LocationList';
import { setupMarkerHoverEvents } from './MapMarkers';

// Initialize map with all required map layers
export const initializeMap = ({
  mapContainer,
  setMapError,
  setMapReady,
  sourcesReadyRef,
  shouldShowDistanceLabels
}) => {
  if (!mapContainer?.current) {
    console.error("Map container not ready");
    return null;
  }
  
  try {
    // Initialize map
    const urlParams = new URLSearchParams(window.location.search);
    const token = urlParams.get('mapbox_token') || process.env.REACT_APP_MAPBOX_ACCESS_TOKEN;
    if (!token) {
      setMapError('Missing Mapbox access token. Please add ?mapbox_token=your_token to URL or set REACT_APP_MAPBOX_ACCESS_TOKEN in .env');
      return null;
    }
    
    mapboxgl.accessToken = token;
    
    // Create map instance
    const map = new mapboxgl.Map({
      container: mapContainer.current,
      style: MAPBOX_STYLE,
      center: [MELBOURNE_COORDINATES.lng, MELBOURNE_COORDINATES.lat],
      zoom: 10,
      attributionControl: false
    });
    
    // Expose a global reloadMap function for debugging
    window.reloadMap = (pathData) => {
      console.log('[DEBUG-MAP-INITIALIZER] Manually reloading map layers via reloadMap()', {
        hasCustomPathData: !!pathData,
        dataType: pathData ? typeof pathData : 'none'
      });
      
      if (!map) {
        console.error('[DEBUG-MAP-INITIALIZER] Map not initialized');
        return;
      }
      
      if (!sourcesReadyRef.current) {
        console.error('[DEBUG-MAP-INITIALIZER] Sources not ready');
        return;
      }
      
      try {
        if (pathData && map.getSource(AUTO_PATH_SOURCE)) {
          console.log('[DEBUG-MAP-INITIALIZER] Attempting to update source data directly');
          map.getSource(AUTO_PATH_SOURCE).setData(pathData);
          
          if (map.getLayer(AUTO_PATH_LAYER)) {
            map.setLayoutProperty(AUTO_PATH_LAYER, 'visibility', 'visible');
          }
          
          map.triggerRepaint();
          console.log('[DEBUG-MAP-INITIALIZER] Direct data update succeeded');
          return; 
        }
      } catch (err) {
        console.error('[DEBUG-MAP-INITIALIZER] Error updating source data directly:', err);
   
      }
      
      try {
        console.log('[DEBUG-MAP-INITIALIZER] Starting complete layer rebuild');
        
        if (map.getLayer(AUTO_PATH_LAYER)) {
          console.log('[DEBUG-MAP-INITIALIZER] Removing auto path layer');
          map.removeLayer(AUTO_PATH_LAYER);
        }
        
        if (map.getLayer(CUSTOM_PATH_LAYER)) {
          console.log('[DEBUG-MAP-INITIALIZER] Removing custom path layer');
          map.removeLayer(CUSTOM_PATH_LAYER);
        }
        
        if (map.getSource(AUTO_PATH_SOURCE)) {
          console.log('[DEBUG-MAP-INITIALIZER] Removing auto path source');
          map.removeSource(AUTO_PATH_SOURCE);
        }
        
        if (map.getSource(CUSTOM_PATH_SOURCE)) {
          console.log('[DEBUG-MAP-INITIALIZER] Removing custom path source');
          map.removeSource(CUSTOM_PATH_SOURCE);
        }
        
        console.log('[DEBUG-MAP-INITIALIZER] Adding auto path source');
        map.addSource(AUTO_PATH_SOURCE, {
          type: 'geojson',
          data: pathData || {
            type: 'Feature',
            properties: {},
            geometry: { type: 'LineString', coordinates: [] }
          }
        });
        
        console.log('[DEBUG-MAP-INITIALIZER] Adding custom path source');
        map.addSource(CUSTOM_PATH_SOURCE, {
          type: 'geojson',
          data: {
            type: 'Feature',
            properties: {},
            geometry: { type: 'LineString', coordinates: [] }
          }
        });
        
        console.log('[DEBUG-MAP-INITIALIZER] Adding auto path layer');
        map.addLayer({
          id: AUTO_PATH_LAYER,
          type: 'line',
          source: AUTO_PATH_SOURCE,
          layout: {
            'line-join': 'round',
            'line-cap': 'round',
            'visibility': 'visible'
          },
          paint: {
            'line-color': PATH_STYLES.auto.color,
            'line-width': PATH_STYLES.auto.width,
            'line-opacity': PATH_STYLES.auto.opacity
          }
        }, POINTS_CIRCLE_LAYER); // Add BEFORE the points layer
        
        console.log('[DEBUG-MAP-INITIALIZER] Adding custom path layer');
        map.addLayer({
          id: CUSTOM_PATH_LAYER,
          type: 'line',
          source: CUSTOM_PATH_SOURCE,
          layout: {
            'line-join': 'round',
            'line-cap': 'round',
            'visibility': 'visible'
          },
          paint: {
            'line-color': PATH_STYLES.custom.color,
            'line-width': PATH_STYLES.custom.width,
            'line-opacity': PATH_STYLES.custom.opacity,
            'line-dasharray': [2, 1] // Dashed line for custom path
          }
        }, POINTS_CIRCLE_LAYER); // Add BEFORE the points layer
        
        map.triggerRepaint();
        console.log('[DEBUG-MAP-INITIALIZER] Map layers rebuild completed');
      } catch (err) {
        console.error('[DEBUG-MAP-INITIALIZER] Error during rebuild:', err);
        
        // Try one final fallback method - create unique IDs
        try {
          console.log('[DEBUG-MAP-INITIALIZER] Attempting fallback with unique IDs');
          const timestamp = Date.now();
          const autoLayerId = `${AUTO_PATH_LAYER}-${timestamp}`;
          const autoSourceId = `${AUTO_PATH_SOURCE}-${timestamp}`;
          
          map.addSource(autoSourceId, {
            type: 'geojson',
            data: pathData || {
              type: 'Feature',
              properties: {},
              geometry: { type: 'LineString', coordinates: [] }
            }
          });
          
          map.addLayer({
            id: autoLayerId,
            type: 'line',
            source: autoSourceId,
            layout: {
              'line-join': 'round',
              'line-cap': 'round',
              'visibility': 'visible'
            },
            paint: {
              'line-color': PATH_STYLES.auto.color,
              'line-width': PATH_STYLES.auto.width,
              'line-opacity': PATH_STYLES.auto.opacity
            }
          }, POINTS_CIRCLE_LAYER);
          
          console.log('[DEBUG-MAP-INITIALIZER] Fallback layer added with IDs:', {
            sourceId: autoSourceId,
            layerId: autoLayerId
          });
        } catch (fallbackErr) {
          console.error('[DEBUG-MAP-INITIALIZER] Fallback also failed:', fallbackErr);
        }
      }
    };
    
    map.addControl(new mapboxgl.NavigationControl(), 'bottom-right');
    
    // Use a safely referenced variable to track map instance
    let mapRef = map;
    
    // Listen for container size changes to resize map
    const resizeObserver = new ResizeObserver(() => {
      if (mapRef) {
        try {
          // Check if map container exists and is connected to DOM
          if (mapContainer.current && document.body.contains(mapContainer.current)) {
            mapRef.resize();
          }
        } catch (error) {
          console.error('Error during map resize:', error);
        }
      }
    });
    
    if (mapContainer.current) {
      resizeObserver.observe(mapContainer.current);
    }
    
    // When map loads, initialize data sources and layers
    map.on('load', () => {
      try {
        initializeMapLayers(map, shouldShowDistanceLabels);
        setupMarkerHoverEvents(map);
        
        sourcesReadyRef.current = true;
        setMapReady(true);
      } catch (err) {
        console.error("Error initializing map data sources and layers:", err);
        setMapError("Error initializing map data sources and layers");
      }
    });
    
    // Cleanup function to ensure map reference is cleared
    const cleanup = () => {
      mapRef = null;
    };
    
    return { map, resizeObserver, cleanup };
  } catch (error) {
    console.error("Error initializing map:", error);
    setMapError("Error initializing map");
    return null;
  }
};

// Initialize map layers
export const initializeMapLayers = (map, shouldShowDistanceLabels) => {
  if (!map) return;
  
  // 1. Add point data source
  map.addSource(POINTS_SOURCE, {
    type: 'geojson',
    data: {
      type: 'FeatureCollection',
      features: []
    }
  });
  
  // 2. Add point circle layer
  map.addLayer({
    id: POINTS_CIRCLE_LAYER,
    type: 'circle',
    source: POINTS_SOURCE,
    paint: {
      // Circle color - set based on point type or if it's a start point
      'circle-color': [
        'case',
        ['==', ['get', 'isStart'], true], MARKER_COLORS[LocationType.START],
        ['==', ['get', 'type'], LocationType.END], MARKER_COLORS[LocationType.END],
        ['==', ['get', 'type'], LocationType.WAYPOINT], MARKER_COLORS[LocationType.WAYPOINT],
        MARKER_COLORS[LocationType.NORMAL]
      ],
      'circle-radius': 14,
      'circle-stroke-width': 2,
      'circle-stroke-color': '#ffffff',
      'circle-opacity': 0.9
    }
  });
  
  // 3. Add point symbol layer - numbers displayed directly on points
  map.addLayer({
    id: POINTS_SYMBOL_LAYER,
    type: 'symbol',
    source: POINTS_SOURCE,
    layout: {
      'text-field': ['get', 'name'],
      'text-font': ['Open Sans Semibold', 'Arial Unicode MS Bold'],
      'text-size': 22,
      'text-allow-overlap': true,
      'text-ignore-placement': true,
      'text-anchor': 'center', // Ensure text is centered on point
      'text-offset': [0, 0],   // Avoid any offset
      'text-justify': 'center' // Text internal alignment
    },
    paint: {
      'text-color': '#ffffff',
      'text-halo-width': 0.5,
      'text-halo-color': 'rgba(0,0,0,0.3)'
    }
  });
  
  // 4. Add auto path line data source
  map.addSource(AUTO_PATH_SOURCE, {
    type: 'geojson',
    data: {
      type: 'Feature',
      properties: {
        pathType: 'auto'
      },
      geometry: {
        type: 'LineString',
        coordinates: []
      }
    }
  });
  
  // 5. Add auto path line layer
  map.addLayer({
    id: AUTO_PATH_LAYER,
    type: 'line',
    source: AUTO_PATH_SOURCE,
    layout: {
      'line-join': 'round',
      'line-cap': 'round',
      'visibility': 'visible' // Initially set to visible, controlled by separate useEffect
    },
    paint: {
      'line-color': PATH_STYLES.auto.color,
      'line-width': PATH_STYLES.auto.width,
      'line-opacity': PATH_STYLES.auto.opacity,
      'line-dasharray': [1, 0] // Auto path uses solid line
    }
  }, POINTS_CIRCLE_LAYER); // Add BEFORE the points layer to ensure points are on top
  
  // 6. Add custom path line data source
  map.addSource(CUSTOM_PATH_SOURCE, {
    type: 'geojson',
    data: {
      type: 'Feature',
      properties: {
        pathType: 'custom'
      },
      geometry: {
        type: 'LineString',
        coordinates: []
      }
    }
  });
  
  // 7. Add custom path line layer
  map.addLayer({
    id: CUSTOM_PATH_LAYER,
    type: 'line',
    source: CUSTOM_PATH_SOURCE,
    layout: {
      'line-join': 'round',
      'line-cap': 'round',
      'visibility': 'visible' // Initially set to visible, controlled by separate useEffect
    },
    paint: {
      'line-color': PATH_STYLES.custom.color,
      'line-width': PATH_STYLES.custom.width,
      'line-opacity': PATH_STYLES.custom.opacity,
      'line-dasharray': [2, 2] // Custom path uses dashed line
    }
  }, POINTS_CIRCLE_LAYER); // Add BEFORE the points layer to ensure points are on top
  
  // 8. Add distance label data source
  map.addSource(DISTANCE_LABELS_SOURCE, {
    type: 'geojson',
    data: {
      type: 'FeatureCollection',
      features: []
    }
  });
  
  // 9. Add distance label layer
  map.addLayer({
    id: DISTANCE_LABELS_LAYER,
    type: 'symbol',
    source: DISTANCE_LABELS_SOURCE,
    layout: {
      'text-field': ['get', 'distance'],
      'text-font': ['Open Sans Semibold', 'Arial Unicode MS Bold'],
      'text-size': 14,
      'text-allow-overlap': true,
      'text-ignore-placement': true,
      'symbol-placement': 'point',
      'text-justify': 'center',
      'text-anchor': 'center',
      'visibility': shouldShowDistanceLabels ? 'visible' : 'none'
    },
    paint: {
      'text-color': '#000000',
      'text-halo-width': 2,
      'text-halo-color': 'rgba(255,255,255,0.9)'
    }
  });
}; 