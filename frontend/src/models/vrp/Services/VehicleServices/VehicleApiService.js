/**
 * Vehicle API Service
 * Handles interactions with backend APIs related to vehicles
 */
import axios from 'axios';
import { 
  VRP_SOLVE_API, 
  VRP_ALGORITHMS_API
} from '../../../../config';

// Color pool for vehicle paths
const COLORS_POOL = [
  '#4285F4', // Bright Blue
  '#EA4335', // Bright Red
  '#FBBC05', // Bright Yellow
  '#34A853', // Bright Green
  '#9C27B0', // Purple
  '#FF9800', // Orange
  '#00BCD4', // Cyan
  '#E91E63', // Pink
  '#673AB7', // Deep Purple
  '#009688'  // Teal
];

// Used colors tracker (module level)
const usedColors = new Set();

/**
 * Convert locations to GeoJSON format
 * @param {Array} locations - Array of location objects
 * @returns {Object} - GeoJSON FeatureCollection
 */
const convertLocationsToGeoJson = (locations) => {
  return {
    type: 'FeatureCollection',
    features: locations.map(loc => ({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [loc.longitude, loc.latitude] // GeoJSON format is [longitude,latitude]
      },
      properties: {
        id: loc.id,
        name: loc.name || ''
      }
    }))
  };
};

/**
 * Format locations to backend API expected format
 * @param {Array} locations - Array of location objects
 * @returns {Array} - Formatted location objects
 */
const formatLocationsForApi = (locations) => {
  return locations.map(loc => ({
    id: loc.id,
    lat: loc.latitude,
    lng: loc.longitude,
    name: loc.name
  }));
};

/**
 * Process vehicle path data from API response
 * @param {Object} responseData - API response data
 * @param {Array} locations - Original location objects
 * @returns {Object} - Processed result containing paths and metadata
 */
const processVehiclePathsFromResponse = (responseData, locations) => {
  const isVrp = responseData.geojson?.properties?.is_vrp || false;
  const vehiclePathData = responseData.vehicle_paths || [];
  const formattedVehiclePaths = [];
  
  if (isVrp && vehiclePathData.length > 0) {
    // Process multi-vehicle paths
    for (const vehicle of vehiclePathData) {
      const pathObjects = mapPathIdsToLocations(vehicle.path, locations);
      
      if (pathObjects.length > 0) {
        formattedVehiclePaths.push({
          id: `vehicle_${vehicle.vehicle_id}`,
          vehicle_id: vehicle.vehicle_id,
          path: pathObjects,
          color: vehicle.color || getRandomColor(),
          distance: vehicle.distance || 0
        });
      }
    }
  } else if (responseData.path && responseData.path.length > 0) {
    // Fallback to single vehicle (backward compatibility)
    const pathObjects = mapPathIdsToLocations(responseData.path, locations);
    
    if (pathObjects.length > 0) {
      formattedVehiclePaths.push({
        id: 'vehicle_1',
        vehicle_id: 1,
        path: pathObjects,
        color: '#1A237E',  // Deep Indigo
        distance: responseData.distance
      });
    }
  }
  
  // Ensure path property is always a valid array
  const path = Array.isArray(responseData.path) ? responseData.path : [];
  if (!Array.isArray(responseData.path)) {
    console.warn('Warning: API response path is not an array:', responseData.path);
  }
  
  return {
    path,
    vehiclePaths: formattedVehiclePaths,
    isVrp,
    distance: responseData.distance,
    time: responseData.duration,
    algorithm: responseData.algorithm,
    vehicleCount: responseData.vehicle_count,
    maxCapacity: responseData.max_capacity,
    minVehiclesNeeded: responseData.min_vehicles_needed,
    geojson: responseData.geojson
  };
};

/**
 * Map path IDs to location objects
 * @param {Array} pathIds - Array of location IDs
 * @param {Array} locations - Array of location objects
 * @returns {Array} - Array of location objects in path
 */
const mapPathIdsToLocations = (pathIds, locations) => {
  if (!pathIds || !Array.isArray(pathIds)) {
    return [];
  }
  
  return pathIds
    .map(pointId => {
      const location = locations.find(loc => loc.id === pointId);
      return location || null;
    })
    .filter(Boolean); // Filter out null values
};

/**
 * Solve VRP problem
 * @param {string} groupId - Group ID
 * @param {Array} locations - Array of location points
 * @param {string} startId - Start point ID (optional)
 * @param {string} algorithm - Algorithm name (optional, defaults to "capacitated_savings")
 * @param {boolean} useGeoJson - Whether to use GeoJSON format for location data (optional, defaults to true)
 * @param {number} maxCapacity - Maximum capacity per vehicle (optional, defaults to 0 = unlimited)
 * @returns {Object} - Result containing path, distance and time
 */
export const solveVrp = async (groupId, locations, startId = null, algorithm = "capacitated_savings", useGeoJson = true, maxCapacity = 0) => {
  try {
    // Build request parameters
    const requestParams = buildVrpRequestParams(groupId, locations, startId, algorithm, useGeoJson, maxCapacity);
    
    // Call API
    const response = await callVrpApi(requestParams);
    
    if (response.data.success) {
      // Process the response data
      return processVehiclePathsFromResponse(response.data.data, locations);
    } else {
      console.error('Error returned from VRP solve API:', response.data.error);
      throw new Error(response.data.error || 'Error solving VRP');
    }
  } catch (error) {
    console.error('Error in solveVrp function:', error);
    throw error;
  }
};

/**
 * Build VRP request parameters
 * @param {string} groupId - Group ID
 * @param {Array} locations - Array of location points
 * @param {string} startId - Start point ID
 * @param {string} algorithm - Algorithm name
 * @param {boolean} useGeoJson - Whether to use GeoJSON format
 * @param {number} maxCapacity - Maximum capacity per vehicle
 * @returns {Object} - Request parameters object
 */
const buildVrpRequestParams = (groupId, locations, startId, algorithm, useGeoJson, maxCapacity) => {
  const requestParams = {
    group_id: groupId,
    params: {
      start_id: startId,
      algorithm: algorithm,
      max_capacity: maxCapacity
    }
  };
  
  console.log('VRP Request with capacity:', {
    algorithm: algorithm,
    maxCapacity: maxCapacity,
    useGeoJson: useGeoJson
  });
  
  if (useGeoJson) {
    // Convert to GeoJSON format
    const locationsGeoJson = convertLocationsToGeoJson(locations);
    requestParams.params.locations_geojson = locationsGeoJson;
    console.log('Sending VRP request using GeoJSON format:', locationsGeoJson);
  } else {
    // Use traditional format
    const formattedLocations = formatLocationsForApi(locations);
    requestParams.params.locations = formattedLocations;
  }
  
  return requestParams;
};

/**
 * Call VRP API with request parameters
 * @param {Object} requestParams - Request parameters
 * @returns {Object} - API response
 */
const callVrpApi = async (requestParams) => {
  try {
    return await axios.post(VRP_SOLVE_API, requestParams);
  } catch (error) {
    console.error('Error calling VRP solve API:', error);
    console.error('Request params were:', JSON.stringify(requestParams, null, 2));
    throw error;
  }
};

// Generate random color that hasn't been used yet
const getRandomColor = () => {
  // Filter out already used colors
  const availableColors = COLORS_POOL.filter(color => !usedColors.has(color));
  
  // If all colors are used, reset and use any color
  if (availableColors.length === 0) {
    // Reset used colors if all colors are used
    usedColors.clear();
    return COLORS_POOL[Math.floor(Math.random() * COLORS_POOL.length)];
  }
  
  // Choose a random color from available colors
  const randomColor = availableColors[Math.floor(Math.random() * availableColors.length)];
  
  // Add to used colors
  usedColors.add(randomColor);
  
  return randomColor;
};

/**
 * Get VRP available algorithm information
 * Returns all available algorithms and their details
 * @returns {Object} - Object containing list of available algorithms and algorithm details
 */
export const getVrpAlgorithms = async () => {
  try {
    const response = await axios.get(VRP_ALGORITHMS_API);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      console.error('Error returned from VRP algorithms API:', response.data.error);
      throw new Error(response.data.error || 'Failed to get VRP algorithm information');
    }
  } catch (error) {
    console.error('Error calling VRP algorithms API:', error);
    throw error;
  }
}; 