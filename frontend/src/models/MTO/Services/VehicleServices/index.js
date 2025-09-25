/**
 * Vehicle Services Module
 * Exports all vehicle-related service functionality
 */

// Import vehicle API service functionality
import { 
  solveMto,
  getMtoAlgorithms
} from './VehicleApiService';

// Import vehicle path service functionality
import {
  calculateTotalVehiclePathsDistance,
  getVehiclePathById,
  vehiclePathsToGeoJson
} from './VehiclePathService';

// Export all vehicle service functionality
export {
  // Vehicle API Services
  solveMto,
  getMtoAlgorithms,
  
  // Vehicle Path Services
  calculateTotalVehiclePathsDistance,
  getVehiclePathById,
  vehiclePathsToGeoJson
}; 