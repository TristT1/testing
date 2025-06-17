import React, { useState, useEffect } from 'react';

import 'mapbox-gl/dist/mapbox-gl.css';
import Legend from './Legend';
import { createMapClickHandler, createPointClickHandler } from './MapEventHandlers';
import { getVehiclePathsFromCustomPath } from './VehiclePathUtils';
import { 
  shouldShowAutoPath, 
  shouldShowCustomPath, 
  shouldShowUnfinishedPath,
  shouldShowDistanceLabels,
  hasPathsToShow,
  getMapContainerClassName,
  isMapClickAddPointEnabled,
  isPointSelectionEnabled
} from '../Services/MapServices/MapService';

// Import custom hooks
import { useMapState } from './hooks/useMapState';
import { usePathVisibility } from './hooks/usePathVisibility';
import { usePathEffects } from './hooks/usePathEffects';

// Import VRP context
import { useVrp } from '../context/VrpContext';

// Import unified styles
import './styles/index.js';

/**
 * VRP Map Component
 * Integrated based on split functional modules
 * Now using VrpContext for state management
 */
export default function MapComponent() {
  // Use VRP context for state management
  const {
    // Mode management
    currentMode,
    setupSubmode,
    
    // Data state
    locations,
    startId,
    setLocations,
    setStartId,
    
    // Path management
    setPath,
    visiblePaths: paths,
    
    // Vehicle path management (for unfinished paths)
    vehiclePaths,
    selectedVehicleIndex,
    pathComplete,
    customVehicleCount,
    
    // Map interaction
    mapPointSelectCallback
  } = useVrp();
  
  const [mapError, setMapError] = useState(null);
  const [debugInfo, setDebugInfo] = useState({});
  
  // Destructure paths object, now it's always an object
  const autoPath = paths.auto || [];
  const customPath = paths.custom || [];
  
  // Use service functions to calculate various path display flags
  const showAutoPath = shouldShowAutoPath(currentMode);
  const showCustomPath = shouldShowCustomPath(currentMode);
  const showUnfinishedPath = shouldShowUnfinishedPath(currentMode);
  const showDistanceLabels = shouldShowDistanceLabels(currentMode);
  
  // Calculate if there's path data to determine whether to show legend
  const { hasAutoPaths, hasCustomPaths } = hasPathsToShow(showAutoPath, showCustomPath, autoPath, customPath);

  // Use custom hooks
  const {
    mapContainer,
    map,
    mapReady,
    sourcesReadyRef,
    isMountedRef
  } = useMapState(showDistanceLabels);
  
  // Update debug information
  useEffect(() => {
    setDebugInfo({
      mapContainerExists: !!mapContainer.current,
      mapInstanceExists: !!map.current,
      mapReady: mapReady,
      sourcesReady: sourcesReadyRef.current,
      currentMode: currentMode,
      showDistanceLabels: showDistanceLabels,
      selectedVehicle: selectedVehicleIndex,
      pathComplete: pathComplete
    });
  }, [mapContainer, map, mapReady, sourcesReadyRef, currentMode, showDistanceLabels, selectedVehicleIndex, pathComplete]);
  
  // Manage path visibility
  usePathVisibility({
    map, 
    mapReady, 
    sourcesReadyRef,
    showAutoPath, 
    showCustomPath,
    showUnfinishedPath,
    showDistanceLabels,
    paths,
    locations,
    vehiclePaths,
    selectedVehicleIndex,
    pathComplete
  });
  
  // Manage path effects
  usePathEffects({
    map,
    mapReady,
    sourcesReadyRef,
    isMountedRef,
    locations,
    startId,
    autoPath,
    customPath,
    showAutoPath,
    showCustomPath,
    showDistanceLabels,
    customVehicleCount
  });
  
  // Get vehicle paths for legend
  const vehiclePathsForLegend = getVehiclePathsFromCustomPath(customPath);
  
  // Create event handlers only if map is ready
  const mapClickHandler = createMapClickHandler(
    map.current, 
    locations, 
    currentMode, 
    setupSubmode, 
    setLocations
  );
  
  const pointClickHandler = createPointClickHandler(
    map.current, 
    locations, 
    startId, 
    currentMode, 
    setStartId, 
    mapPointSelectCallback
  );
  
  // Add event listeners when map is ready - with improved handling
  useEffect(() => {
    if (!map.current || !mapReady) return;
    
    console.log(`[DEBUG-MAP] Setting up map event listeners. Mode: ${currentMode}, Callback: ${!!mapPointSelectCallback}`);
    
    // Clean up previous listeners to avoid duplicates
    if (map.current._hasClickListeners) {
      // Remove specific event listeners
      map.current.off('click', map.current._mapClickHandler);
      map.current.off('click', map.current._pointClickHandler);
      map.current._hasClickListeners = false;
      console.log('[DEBUG-MAP] Removed previous click listeners');
    }
    
    // Store handlers for cleanup
    map.current._mapClickHandler = mapClickHandler;
    map.current._pointClickHandler = pointClickHandler;
    
    // Add map click handler if adding points by clicking is enabled
    if (isMapClickAddPointEnabled(currentMode, setupSubmode)) {
      map.current.on('click', mapClickHandler);
      console.log('[DEBUG-MAP] Added map click handler for adding points');
    }
    
    // Add point click handler if point selection is enabled
    if (isPointSelectionEnabled(currentMode)) {
      // Log callback state to help debug
      console.log(`[DEBUG-MAP] Point selection enabled for Custom Path. Callback status: ${!!mapPointSelectCallback}`);
      
      if (mapPointSelectCallback) {
        console.log('[DEBUG-MAP] Valid callback detected, adding point click handler');
        // Create and attach point click handler
        map.current.on('click', pointClickHandler);
      } else {
        console.warn('[DEBUG-MAP] Warning: Point selection enabled but no callback is set!');
      }
    }
    
    // Mark that event listeners have been added
    map.current._hasClickListeners = true;
    
    // Cleanup function
    return () => {
      if (map.current) {
        // Remove specific event listeners
        map.current.off('click', map.current._mapClickHandler);
        map.current.off('click', map.current._pointClickHandler);
        map.current._hasClickListeners = false;
        console.log('[DEBUG-MAP] Cleaned up click listeners on unmount/update');
      }
    };
  }, [map, mapReady, currentMode, setupSubmode, mapClickHandler, pointClickHandler, mapPointSelectCallback]);
  
  // Get container class name with correct parameters
  const containerClassName = getMapContainerClassName(currentMode, setupSubmode);
  
  return (
    <div className={containerClassName} style={{position: 'relative', width: '100%', height: '100%'}}>
      {mapError && (
        <div className="map-error">
          <p>Error loading map: {mapError}</p>
        </div>
      )}
      
      {/* Debug panel - Visible in development mode */}
      {process.env.NODE_ENV === 'development' && (
        <div className="map-debug-panel" style={{position: 'absolute', bottom: '10px', left: '10px', zIndex: 100, background: 'rgba(255,255,255,0.8)', padding: '5px', fontSize: '12px', maxWidth: '300px'}}>
          <div>Map Container: {debugInfo.mapContainerExists ? '✅' : '❌'}</div>
          <div>Map Instance: {debugInfo.mapInstanceExists ? '✅' : '❌'}</div>
          <div>Map Ready: {debugInfo.mapReady ? '✅' : '❌'}</div>
          <div>Sources Ready: {debugInfo.sourcesReady ? '✅' : '❌'}</div>
          <div>Mode: {debugInfo.currentMode}</div>
          <div>Point Select Callback: {mapPointSelectCallback ? '✅' : '❌'}</div>
        </div>
      )}
      
      <div 
        ref={mapContainer} 
        className="vrp-map-container" 
        style={{width: '100%', height: '100%', position: 'absolute'}}
      />
      
      {(hasAutoPaths || hasCustomPaths) && (
        <Legend 
          showAutoPath={showAutoPath && hasAutoPaths}
          showCustomPath={showCustomPath && hasCustomPaths}
          hasAutoPaths={hasAutoPaths}
          hasCustomPaths={hasCustomPaths}
          showDistanceLabels={showDistanceLabels}
          vehiclePaths={vehiclePathsForLegend}
        />
      )}
    </div>
  );
} 