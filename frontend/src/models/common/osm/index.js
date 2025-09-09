/**
 * OSM Module - Unified Export
 * Centralized OpenStreetMap functionality for all modules
 */

// Components
export { default as OSMControls } from './components/OSMControls';
export { default as RoadNetworkLayer, useRoadNetworkLayer } from './components/RoadNetworkLayer';

// Services
export { default as OSMService } from './services/OSMService';

// Hooks
export { default as useOSMIntegration } from './hooks/useOSMIntegration';

// Constants
export { 
  OSM_CONFIG, 
  ROAD_COLORS, 
  ROAD_WIDTHS, 
  NETWORK_TYPES, 
  CACHE_CONFIG 
} from './constants';

// Types
export { 
  LocationType,
  createNetworkConfig,
  createLocation,
  createOSMResponse,
  createRoadFeature
} from './types';

// Default export for convenience
export default {
  // Components
  OSMControls: () => import('./components/OSMControls'),
  RoadNetworkLayer: () => import('./components/RoadNetworkLayer'),
  
  // Services
  OSMService: () => import('./services/OSMService'),
  
  // Hooks
  useOSMIntegration: () => import('./hooks/useOSMIntegration'),
};
