/**
 * Map Services Module
 * Provides functionality related to map display, styling and interaction
 */

// Import map service functionality
import {
  getVisiblePaths,
  shouldShowAutoPath,
  shouldShowCustomPath,
  shouldShowDistanceLabels,
  hasPathsToShow,
  getMapContainerClassName
} from './MapService';

// Import interaction service functionality - functionality related to map interaction
import {
  useMapPointSelect,
  isMapClickAddPointEnabled,
  isPointSelectionEnabled
} from './InteractionService';

// Export all map service functionality
export {
  // Map display service
  getVisiblePaths,
  shouldShowAutoPath,
  shouldShowCustomPath,
  shouldShowDistanceLabels,
  hasPathsToShow,
  getMapContainerClassName,
  
  // Map interaction service
  useMapPointSelect,
  isMapClickAddPointEnabled,
  isPointSelectionEnabled
}; 