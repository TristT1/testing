// MTO API service functions
import axios from 'axios';
import { 
  MTO_SOLVE_API, 
  MTO_ALGORITHMS_API
} from '../../../../config';

import { globalColorManager } from '../../utils/ColorManager';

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

// Format locations for API
const formatLocationsForApi = (locations) => {
  return locations.map(loc => ({
    id: loc.id,
    lat: loc.latitude,
    lng: loc.longitude,
    name: loc.name
  }));
};

const processResponse = (responseData, locations) => {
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
          color: vehicle.color || getVehicleColor(vehicle.vehicle_id, vehicle),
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
        color: getVehicleColor(1, { distance: responseData.distance }),
        distance: responseData.distance
      });
    }
  }
  
  // Ensure path property is always a valid array
  const path = Array.isArray(responseData.path) ? responseData.path : [];
  if (!Array.isArray(responseData.path)) {
    console.warn('Got weird path data back from API:', responseData.path);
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

// Map IDs to location objects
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

export const solveMto = async (groupId, locations, startId = null, algorithm = "capacitated_savings", useGeoJson = true) => {
  try {
    // Build request parameters
    const requestParams = buildRequest(groupId, locations, startId, algorithm, useGeoJson);
    
    // Call API
    const response = await callApi(requestParams);
    
    if (response.data.success) {
      // Process the response data
      return processResponse(response.data.data, locations);
    } else {
      throw new Error(response.data.error || 'Solve failed');
    }
  } catch (error) {
    console.error('Solve failed:', error);
    throw error;
  }
};

const buildRequest = (groupId, locations, startId, algorithm, useGeoJson) => {
  const requestParams = {
    group_id: groupId,
    params: {
      start_id: startId,
      algorithm: algorithm
    }
  };

  if (useGeoJson) {
    // Convert to GeoJSON format
    const locationsGeoJson = convertLocationsToGeoJson(locations);
    requestParams.params.locations_geojson = locationsGeoJson;

  } else {
    // Use traditional format
    const formattedLocations = formatLocationsForApi(locations);
    requestParams.params.locations = formattedLocations;
  }
  
  return requestParams;
};

const callApi = async (requestParams) => {
  try {
    return await axios.post(MTO_SOLVE_API, requestParams);
  } catch (error) {
    console.error('API call failed:', error);
    throw error;
  }
};

const getVehicleColor = (vehicleId, vehicleData = {}) => {
  return globalColorManager.getVehicleColor(vehicleId, vehicleData);
};

export const getMtoAlgorithms = async () => {
  try {
    const response = await axios.get(MTO_ALGORITHMS_API);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      console.error('Algorithm fetch failed:', response.data.error);
      throw new Error(response.data.error || 'Failed to get algorithms');
    }
  } catch (error) {
    console.error('Algorithm API failed:', error);
    throw error;
  }
}; 