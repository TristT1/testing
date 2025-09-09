/**
 * OSM Type Definitions
 * Centralized type definitions for OSM functionality
 */

// Location Type
export const LocationType = {
  NORMAL: 'normal',
  START: 'start',
  END: 'end',
  WAYPOINT: 'waypoint',
  SUPPLY: 'supply',
  DEMAND: 'demand'
};

// Network Request Configuration
export const createNetworkConfig = (options = {}) => ({
  place_name: options.place_name || "Melbourne, Australia",
  bbox: options.bbox || null,
  network_type: options.network_type || "drive",
  ...options
});

// Location Data Structure
export const createLocation = (data = {}) => ({
  id: data.id || null,
  name: data.name || '',
  latitude: data.latitude || 0,
  longitude: data.longitude || 0,
  type: data.type || LocationType.NORMAL,
  address: data.address || '',
  ...data
});

// OSM Response Structure
export const createOSMResponse = (data = {}) => ({
  type: 'FeatureCollection',
  features: data.features || [],
  properties: {
    source: 'OpenStreetMap',
    timestamp: new Date().toISOString(),
    count: data.features?.length || 0,
    ...data.properties
  }
});

// Road Feature Structure
export const createRoadFeature = (element) => ({
  type: 'Feature',
  properties: {
    id: element.id,
    highway: element.tags?.highway,
    name: element.tags?.name || 'Unnamed Road',
    oneway: element.tags?.oneway === 'yes',
    maxspeed: element.tags?.maxspeed,
    lanes: element.tags?.lanes ? parseInt(element.tags.lanes) : null
  },
  geometry: {
    type: 'LineString',
    coordinates: element.geometry?.map(node => [node.lon, node.lat]) || []
  }
});

export default {
  LocationType,
  createNetworkConfig,
  createLocation,
  createOSMResponse,
  createRoadFeature
};
