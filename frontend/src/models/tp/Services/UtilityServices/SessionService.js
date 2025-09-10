// TP utility functions
import axios from 'axios';
import { TSP_SAVE_CUSTOM_PATH } from '../../../../config';

// Calculate distance between two points
const haversineDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const d = R * c;
  
  return d;
};

// Calculate total path distance
export const calculatePathDistance = (path, locations) => {
  if (!path || !locations || path.length < 2) return 0;
  
  let totalDistance = 0;
  
  for (let i = 0; i < path.length - 1; i++) {
    const currentLocation = locations.find(loc => loc.id === path[i]);
    const nextLocation = locations.find(loc => loc.id === path[i + 1]);
    
    if (currentLocation && nextLocation) {
      totalDistance += haversineDistance(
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