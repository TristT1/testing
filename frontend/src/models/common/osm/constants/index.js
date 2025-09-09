/**
 * OSM Constants
 * Centralized constants for OSM functionality
 */

// Default Configuration
export const OSM_CONFIG = {
  DEFAULT_BBOX: [-37.9, 144.8, -37.7, 145.1], // Melbourne area [south, west, north, east]
  DEFAULT_PLACE: "Melbourne, Australia",
  DEFAULT_NETWORK_TYPE: "drive",
  DEFAULT_ROAD_TYPES: ['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'residential'],
  DEFAULT_TIMEOUT: 30
};

// Road Type Colors
export const ROAD_COLORS = {
  motorway: '#E8437A',     // Highway - Red
  trunk: '#FF8C00',        // Trunk - Orange
  primary: '#FFD700',      // Primary - Gold
  secondary: '#32CD32',    // Secondary - Green
  tertiary: '#87CEEB',     // Tertiary - Light Blue
  residential: '#DDA0DD',  // Residential - Plum
  default: '#CCCCCC'       // Default - Gray
};

// Road Type Widths
export const ROAD_WIDTHS = {
  motorway: 4,
  trunk: 3,
  primary: 2.5,
  secondary: 2,
  tertiary: 1.5,
  residential: 1,
  default: 1
};

// Network Types
export const NETWORK_TYPES = {
  DRIVE: 'drive',
  WALK: 'walk',
  BIKE: 'bike',
  ALL: 'all'
};

// Cache Settings
export const CACHE_CONFIG = {
  DEFAULT_CACHE_KEY_SUFFIX: 'network.pkl',
  LOCAL_FILE_NAME: 'melbourne_roads_simplified.geojson'
};

export default {
  OSM_CONFIG,
  ROAD_COLORS,
  ROAD_WIDTHS,
  NETWORK_TYPES,
  CACHE_CONFIG
};
