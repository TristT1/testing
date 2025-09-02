/**
 * TSP Services Module Unified Export
 * Export all functionality from various specialized service modules
 */

// Import various service modules
import * as DataServices from './DataServices';
import * as MapServices from './MapServices';
import * as PathServices from './PathServices';
import * as ModeServices from './ModeServices';
import * as UtilityServices from './UtilityServices';

// Unified export of all functionality - Data Services
export const {
  // Data import/export services
  exportLocationsToJson,
  importLocationsFromJson
} = DataServices;

// Unified export of all functionality - Map Services
export const {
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
} = MapServices;

// Unified export of all functionality - Path Services
export const {
  // Path calculation services
  formatDistance,
  haversineDistance,
  
  // Path management services
  usePathManagement,
  getActivePathByMode,
  
  // Path API services
  solveTsp,
  getTspAlgorithms,
  deletePath
} = PathServices;

// Unified export of all functionality - Mode Services
export const {
  // Mode constants and types
  MODES,
  SETUP_SUBMODES,
  
  // Mode management functionality
  useModeSwitching,
  getActiveModeName,
  
  // Mode check functionality
  isAutoMode,
  isCustomMode,
  isSetupMode,
  isCompareMode
} = ModeServices;

// Unified export of all functionality - Utility Services
export const {
  // Path calculation utilities
  calculatePathDistance,
  // Permanent storage utilities
  saveCustomPathToPermanent
} = UtilityServices;

// Note: Session storage functionality has been removed
// TSP now relies purely on in-memory state management 