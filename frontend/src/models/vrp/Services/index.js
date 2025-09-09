/**
 * VRP Service Module Unified Export
 * Exports all functionality from various specialized service modules
 */

// Import various service modules
import * as DataServices from './DataServices';
import * as MapServices from './MapServices';
import * as PathServices from './PathServices';
import * as ModeServices from './ModeServices';
import * as UtilityServices from './UtilityServices';
import * as VehicleServices from './VehicleServices';

// Unified export of all functionality - Data Services
export const {
  // Data export services
  exportLocationsToJson,
  exportLocationsToCsv,
  exportLocationsToGeoJson,
  // Data import services
  importLocationsFromJson,
  importLocationsFromGeoJson,
  importLocationsFromCsv,
  importLocationsFromFile,
  // Path export services
  createPathGeoJson,
  exportPathToGeoJson
} = DataServices;

// Unified export of all functionality - Map Services
export const {
  // Map display related
  getVisiblePaths,
  shouldShowAutoPath,
  shouldShowCustomPath,
  shouldShowDistanceLabels,
  hasPathsToShow,
  getMapContainerClassName,
  // Map interaction related
  isMapClickAddPointEnabled,
  isPointSelectionEnabled,
  // Map hooks
  useMapPointSelect
} = MapServices;

// Unified export of all functionality - Path Services
export const {
  // Path management services
  usePathManagement,
  getActivePathByMode,
  loadSessionPaths,
  // Path calculation services
  calculatePathDistance,
  // Path API services
  getPathsByGroup,
  saveUserPath,
  deletePath,
  comparePathsById
} = PathServices;

// Unified export of all functionality - Vehicle Services
export const {
  // Vehicle API services
  solveVrp,
  getVrpAlgorithms,
  // Vehicle path services
  calculateTotalVehiclePathsDistance,
  getVehiclePathById,
  vehiclePathsToGeoJson
} = VehicleServices;

// Unified export of all functionality - Mode Services
export const {
  // Mode management services
  SETUP_SUBMODES,
  MODES,
  isAutoMode,
  isCustomMode,
  isSetupMode,
  isCompareMode,
  useModeSwitching
} = ModeServices;

// Unified export of all functionality - Utility Services
export const {
  // Session management services
  useSessionInitialization,
  saveOptimizedAutoPath,
  saveOptimizedCustomPath,
  clearSessionPaths,
  clearSessionAutoPath,
  clearSessionCustomPath,
  // Session data management
  cleanupVrpSession,
  getSessionPaths
} = UtilityServices; 