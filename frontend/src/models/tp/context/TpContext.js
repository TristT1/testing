import React, { createContext, useContext, useState, useRef, useCallback, useMemo } from 'react';
import { 
  getVisiblePaths, 
  useMapPointSelect,
  useModeSwitching,
  usePathManagement
} from '../Services';

// Create context
const TpContext = createContext();

// Provide a hook to use the context
export const useTp = () => {
  const context = useContext(TpContext);
  if (!context) {
    throw new Error('useTp must be used within a TpProvider');
  }
  return context;
};

// Context provider component
export const TpProvider = ({ children }) => {
  // Base state
  const [locations, setLocations] = useState([]);
  const [startId, setStartId] = useState('');
  const [visualizationPath, setVisualizationPath] = useState(null);
  const [showPanel, setShowPanel] = useState(true);

  // Use existing service hooks
  const { 
    currentMode, 
    setCurrentMode,
    currentModeRef
  } = useModeSwitching();

  // Use path management hook with enhanced return values
  const {
    autoPath,
    setAutoPath,
    customPath,
    setCustomPath,
    prevAutoPathRef,
    prevCustomPathRef,
    setPath,
    saveAutoPath,
    saveCustomPath
  } = usePathManagement(locations);

  // Use map point selection hook with enhanced return values
  const { 
    mapPointSelectCallback, 
    setMapPointSelect,
    clearMapPointSelect 
  } = useMapPointSelect();

  // Map reference for jump-to-location functionality
  const mapRef = useRef(null);
  const [mapReady, setMapReady] = useState(false);

  // Function to jump to a specific location on the map
  const jumpToLocation = useCallback((latitude, longitude, zoom = 15) => {
    if (!mapRef.current || !mapRef.current.loaded()) {
      console.warn('Map is not ready for jumping to location');
      return;
    }

    try {
      mapRef.current.flyTo({
        center: [longitude, latitude],
        zoom: zoom,
        duration: 1000, // Animation duration in milliseconds
        essential: true // This animation is considered essential with respect to prefers-reduced-motion
      });
    } catch (error) {
      console.error('Error jumping to location:', error);
    }
  }, []);

  // Function to set map reference (to be called from MapComponent)
  const setMapRef = useCallback((map) => {
    mapRef.current = map;
  }, []);

  // Callback to update visualization path
  const handleUpdateVisiblePath = useCallback((partialPath) => {
    if (partialPath === null) {
      setVisualizationPath(null);
    } else if (Array.isArray(partialPath) && partialPath.length > 0) {
      setVisualizationPath(partialPath);
    }
  }, []);

  // Callback to clear all paths
  const clearAllPaths = useCallback(() => {
    setAutoPath([]);
    setCustomPath([]);
    setVisualizationPath(null);
  }, [setAutoPath, setCustomPath]);

  // Calculate visible paths for current mode
  const visiblePaths = useMemo(() => {
    // If there's a visualization path and in Auto Path mode, use it
    if (currentMode === 'Auto Path' && visualizationPath !== null) {
      return { auto: visualizationPath };
    }
    
    // Otherwise use normal path logic
    return getVisiblePaths(currentMode, autoPath, customPath);
  }, [currentMode, autoPath, customPath, visualizationPath]);

  // Value provided to context
  const contextValue = {
    // Base state
    locations,
    setLocations,
    startId,
    setStartId,
    showPanel,
    setShowPanel,
    
    // Mode management
    currentMode,
    setCurrentMode,
    currentModeRef,
    
    // Path management
    autoPath,
    setAutoPath,
    customPath,
    setCustomPath,
    prevAutoPathRef,
    prevCustomPathRef,
    setPath: (path) => setPath(path, currentMode),
    saveAutoPath,
    saveCustomPath,
    clearAllPaths,
    visualizationPath,
    handleUpdateVisiblePath,
    visiblePaths,
    
    // Map interaction
    mapPointSelectCallback,
    setMapPointSelect,
    clearMapPointSelect,
    jumpToLocation,
    mapRef,
    setMapRef,
    mapReady,
    setMapReady
  };

  return (
    <TpContext.Provider value={contextValue}>
      {children}
    </TpContext.Provider>
  );
}; 