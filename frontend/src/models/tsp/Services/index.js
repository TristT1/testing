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
  calculatePathDistance,
  haversineDistance,
  
  // Path management services
  usePathManagement,
  getActivePathByMode,
  loadSessionPaths,
  
  // Path API services
  solveTsp,
  getTspAlgorithms,
  getPathsByGroup,
  saveUserPath,
  deletePath,
  comparePathsById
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
  // Session management functionality
  saveAutoPathToSession,
  saveCustomPathToSession,
  getSessionPaths,
  clearSessionPaths,
  clearSessionAutoPath,
  clearSessionCustomPath,
  deleteGroup,
  cleanupTspSession,
  saveOptimizedAutoPath,
  saveOptimizedCustomPath
} = UtilityServices; 