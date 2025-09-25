
import axios from 'axios';
import { TSP_SAVE_CUSTOM_PATH } from '../../../../config';


const manhattanDistance = (lat1, lon1, lat2, lon2) => {
  const latDiff = Math.abs(lat2 - lat1) * 111;
  const lngDiff = Math.abs(lon2 - lon1) * 111;
  return latDiff + lngDiff;
};

// Calculate path distance
export const calculatePathDistance = (path, locations) => {
  if (!path || !locations || path.length < 2) return 0;
  
  let totalDistance = 0;
  
  for (let i = 0; i < path.length - 1; i++) {
    const currentLocation = locations.find(loc => loc.id === path[i]);
    const nextLocation = locations.find(loc => loc.id === path[i + 1]);
    
    if (currentLocation && nextLocation) {
      totalDistance += manhattanDistance(
        currentLocation.latitude, currentLocation.longitude,
        nextLocation.latitude, nextLocation.longitude
      );
    }
  }
  
  return totalDistance;
};

// Save custom path
export const saveCustomPathToPermanent = async (path, distance) => {
  try {
    const requestData = {
      path: path,
      distance: distance
    };
    const response = await axios.post(TSP_SAVE_CUSTOM_PATH, requestData);
    
    if (response.data.success) {
      return response.data.data;
    } else {
      console.error('Save custom path API returned error:', response.data.error);
      throw new Error(response.data.error || 'Error saving custom path');
    }
  } catch (error) {
    console.error('Error calling save custom path API:', error);
    throw error;
  }
}; 