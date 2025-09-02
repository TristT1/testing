/**
 * Map Services Module
 * Provides map display, styling, and interaction functionality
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

// Import interaction service functionality - Map interaction related features
import {
  useMapPointSelect,
  isMapClickAddPointEnabled,
  isPointSelectionEnabled
} from './InteractionService';

// Export all map service functionality
export {
  // Map display services
  getVisiblePaths,
  shouldShowAutoPath,
  shouldShowCustomPath,
  shouldShowDistanceLabels,
  hasPathsToShow,
  getMapContainerClassName,
  
  // Map interaction services
  useMapPointSelect,
  isMapClickAddPointEnabled,
  isPointSelectionEnabled
}; 