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
  UNFINISHED_PATH_SOURCE,
  UNFINISHED_PATH_LAYER,
  DISTANCE_LABELS_SOURCE,
  DISTANCE_LABELS_LAYER,
  PATH_STYLES
} from './constants';
import { LocationType } from '../Sidebar/LocationList';
import { setupMarkerHoverEvents } from './MapMarkers';

/**
 * Initialize and setup Mapbox map with all necessary configurations
 * 
 * @param {Object} options - Options object
 * @param {Object} options.mapContainer - React ref for the map container element
 * @param {Function} options.setMapError - Function to set map error state
 * @param {Function} options.setMapReady - Function to set map ready state
 * @param {Object} options.sourcesReadyRef - React ref for tracking data source readiness
 * @param {boolean} options.shouldShowDistanceLabels - Flag to control distance labels visibility
 * @returns {Object|null} Map instance and utilities or null if initialization fails
 */
export const initializeMap = ({
  mapContainer,
  setMapError,
  setMapReady,
  sourcesReadyRef,
  shouldShowDistanceLabels
}) => {
  if (!mapContainer.current) return null;
  
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('mapbox_token') || process.env.REACT_APP_MAPBOX_ACCESS_TOKEN;
  if (!token) {
    setMapError('Missing Mapbox access token. Please add ?mapbox_token=your_token to URL or set REACT_APP_MAPBOX_ACCESS_TOKEN in .env');
    return null;
  }
  
  mapboxgl.accessToken = token;
  const map = new mapboxgl.Map({
    container: mapContainer.current,
    style: MAPBOX_STYLE,
    center: [MELBOURNE_COORDINATES.lng, MELBOURNE_COORDINATES.lat],
    zoom: 10,
    attributionControl: false,
  });
  
  map.addControl(new mapboxgl.NavigationControl(), 'bottom-right');
  
  // Use a safely referenceable variable to track map instance
  let mapRef = map;
  
  // Listen for container size changes and resize map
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
};

/**
 * Initialize all map layers and data sources
 * Creates sources and layers for:
 * - Auto path (solid line)
 * - Custom path (dashed line)
 * - Location points (circles with numbers)
 * - Distance labels
 * 
 * @param {Object} map - Mapbox map instance
 * @param {boolean} shouldShowDistanceLabels - Flag to control distance labels visibility
 */
export const initializeMapLayers = (map, shouldShowDistanceLabels) => {
  if (!map) return;
  
  // 1. Add auto path line data source
  map.addSource(AUTO_PATH_SOURCE, {
    type: 'geojson',
    data: {
      type: 'FeatureCollection',
      features: [],
      properties: {
        pathType: 'auto'
      }
    }
  });
  
  // 2. Add auto path line layer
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
      // Use color specified in Feature, or default to auto path color
      'line-color': ['coalesce', ['get', 'color'], PATH_STYLES.auto.color],
      'line-width': PATH_STYLES.auto.width,
      'line-opacity': PATH_STYLES.auto.opacity,
      'line-dasharray': [1, 0] // Auto path uses solid line
    }
  });
  
  // 3. Add custom path line data source
  map.addSource(CUSTOM_PATH_SOURCE, {
    type: 'geojson',
    data: {
      type: 'FeatureCollection',
      features: [],
      properties: {
        pathType: 'custom'
      }
    }
  });
  
  // 4. Add custom path line layer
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
      // Use color specified in Feature, or default to custom path color
      'line-color': ['coalesce', ['get', 'color'], PATH_STYLES.custom.color],
      'line-width': PATH_STYLES.custom.width,
      'line-opacity': PATH_STYLES.custom.opacity,
      'line-dasharray': [2, 2] // Custom path uses dashed line
    }
  });
  
  // 4.5 Add unfinished path line data source
  map.addSource(UNFINISHED_PATH_SOURCE, {
    type: 'geojson',
    data: {
      type: 'FeatureCollection',
      features: [],
      properties: {
        pathType: 'unfinished'
      }
    }
  });
  
  // 4.6 Add unfinished path line layer
  map.addLayer({
    id: UNFINISHED_PATH_LAYER,
    type: 'line',
    source: UNFINISHED_PATH_SOURCE,
    layout: {
      'line-join': 'round',
      'line-cap': 'round',
      'visibility': 'visible'
    },
    paint: {
      // Color based on path properties, use default color if not specified
      'line-color': ['coalesce', ['get', 'color'], PATH_STYLES.unfinished.color],
      
      // Line width based on path status: completed, unfinished but selected, unfinished and unselected
      'line-width': [
        'case',
        ['==', ['get', 'isCompleted'], true], 
        PATH_STYLES.custom.width, // Use custom path width for completed paths
        [
          'case',
          ['==', ['get', 'isSelected'], true], 
          PATH_STYLES.unfinished.width * 1.5, // Increase width by 50% for selected unfinished paths
          PATH_STYLES.unfinished.width // Use default width for unselected unfinished paths
        ]
      ],
      
      // Opacity based on path status
      'line-opacity': [
        'case',
        ['==', ['get', 'isCompleted'], true],
        PATH_STYLES.custom.opacity, // Use custom path opacity for completed paths
        [
          'case',
          ['==', ['get', 'isSelected'], true],
          PATH_STYLES.unfinished.opacity, // Use full opacity for selected unfinished paths
          PATH_STYLES.unfinished.opacity * 0.7 // Slightly more transparent for unselected unfinished paths
        ]
      ],
      
      // Line dash pattern based on path status
      'line-dasharray': [
        'case',
        ['==', ['get', 'isCompleted'], true],
        PATH_STYLES.custom.dasharray || [2, 2], // Use custom path dash pattern for completed paths
        PATH_STYLES.unfinished.dasharray // Use unfinished path dash pattern for unfinished paths
      ]
    }
  });
  
  // 5. Add points data source
  map.addSource(POINTS_SOURCE, {
    type: 'geojson',
    data: {
      type: 'FeatureCollection',
      features: []
    }
  });
  
  // 6. Add points circle layer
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
      // Responsive circle size - based on zoom level (matching TSP standards)
      'circle-radius': [
        'interpolate',
        ['linear'],
        ['zoom'],
        8, 8,    // Zoom level 8: radius 8px (city level)
        10, 12,  // Zoom level 10: radius 12px
        12, 14,  // Zoom level 12: radius 14px (default size)
        15, 18,  // Zoom level 15: radius 18px (street level)
        18, 24   // Zoom level 18: radius 24px (building level)
      ],
      // Responsive stroke width
      'circle-stroke-width': [
        'interpolate',
        ['linear'],
        ['zoom'],
        8, 1,    // City level: thin stroke
        12, 2,   // Default level: normal stroke
        15, 3,   // Street level: thick stroke
        18, 4    // Building level: thickest stroke
      ],
      'circle-stroke-color': '#ffffff',
      'circle-opacity': 0.9
    }
  });
  
  // 7. Add points symbol layer - numbers displayed directly on points
  map.addLayer({
    id: POINTS_SYMBOL_LAYER,
    type: 'symbol',
    source: POINTS_SOURCE,
    layout: {
      'text-field': ['get', 'name'],
      'text-font': ['Open Sans Semibold', 'Arial Unicode MS Bold'],
      // Responsive text size - based on zoom level (matching TSP standards)
      'text-size': [
        'interpolate',
        ['linear'],
        ['zoom'],
        8, 14,   // Zoom level 8: text 14px (city level)
        10, 18,  // Zoom level 10: text 18px
        12, 22,  // Zoom level 12: text 22px (default size)
        15, 26,  // Zoom level 15: text 26px (street level)
        18, 32   // Zoom level 18: text 32px (building level)
      ],
      'text-allow-overlap': true,
      'text-ignore-placement': true,
      'text-anchor': 'center', // Ensure text is centered on point
      'text-offset': [0, 0],   // Avoid any offset
      'text-justify': 'center' // Text internal alignment
    },
    paint: {
      'text-color': '#ffffff',
      // Responsive text halo width (matching TSP standards)
      'text-halo-width': [
        'interpolate',
        ['linear'],
        ['zoom'],
        8, 0.3,   // City level: thin halo
        12, 0.5,  // Default level: normal halo
        15, 0.8,  // Street level: thick halo
        18, 1.2   // Building level: thickest halo
      ],
      'text-halo-color': 'rgba(0,0,0,0.3)'
    }
  });
  
  // 8. Add distance labels data source
  map.addSource(DISTANCE_LABELS_SOURCE, {
    type: 'geojson',
    data: {
      type: 'FeatureCollection',
      features: []
    }
  });
  
  // 9. Add distance labels layer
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
      'visibility': shouldShowDistanceLabels && map.getZoom() > 8 ? 'visible' : 'none'
    },
    paint: {
      'text-color': '#000000',
      'text-halo-width': 3,
      'text-halo-color': 'rgba(255,255,255,0.95)',
      'text-opacity': 0.9
    }
  });
}; 