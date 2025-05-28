import React, { useEffect, useRef, useState } from 'react';
// Since mapbox-gl v3.11.1 CSS is already globally imported in index.html, this import can be kept or removed
import 'mapbox-gl/dist/mapbox-gl.css';
import Legend from './Legend';
import { initializeMap } from './MapInitializer';
import { updateLocations, handleMapClick, handleSelectPoint } from './MapMarkers';
import { updateAutoPath, updateCustomPath, setPathVisibility } from './PathRenderer';
import { updateDistanceLabels, setDistanceLabelsVisibility } from './DistanceLabels';
import { safeSetSourceData } from './utils';
import { POINTS_CIRCLE_LAYER } from './constants';
import { 
  shouldShowAutoPath, 
  shouldShowCustomPath, 
  shouldShowDistanceLabels,
  hasPathsToShow,
  getMapContainerClassName,
  isMapClickAddPointEnabled,
  isPointSelectionEnabled
} from '../Services';
// Import useTsp hook
import { useTsp } from '../context/TspContext';
// Import unified styles
import './styles/index.js';

/**
 * TSP Map Component
 * Uses Context API instead of props
 */
export default function MapComponent() {
  // Get all required state from context
  const {
    currentMode,
    setupSubmode,
    locations,
    setLocations,
    startId,
    setStartId,
    setPath,
    visiblePaths,
    mapPointSelectCallback
  } = useTsp();
  
  const mapContainer = useRef(null);
  const map = useRef(null);
  const [mapError, setMapError] = useState(null);
  const [mapReady, setMapReady] = useState(false);
  const sourcesReadyRef = useRef(false); // Track if data sources are ready
  const cleanupFnRef = useRef(null); // Reference for storing cleanup function
  
  // Destructure paths object, now it's always an object
  const autoPath = visiblePaths.auto || [];
  const customPath = visiblePaths.custom || [];
  
  // Add debug log to check received paths
  useEffect(() => {
    console.log("[MAP-DEBUG] Received paths data:", {
      hasAuto: Array.isArray(visiblePaths.auto),
      autoPathLength: Array.isArray(visiblePaths.auto) ? visiblePaths.auto.length : 0,
      autoPath: Array.isArray(visiblePaths.auto) ? visiblePaths.auto : 'Not an array',
      hasCustom: Array.isArray(visiblePaths.custom),
      customPathLength: Array.isArray(visiblePaths.custom) ? visiblePaths.custom.length : 0
    });
  }, [visiblePaths]);
  
  // Use service functions to calculate various path display flags
  const showAutoPath = shouldShowAutoPath(currentMode);
  const showCustomPath = shouldShowCustomPath(currentMode);
  const showDistanceLabels = shouldShowDistanceLabels(currentMode);
  
  // Calculate if there is path data, used to decide whether to show legend
  const { hasAutoPaths, hasCustomPaths } = hasPathsToShow(showAutoPath, showCustomPath, autoPath, customPath);

  // Track component mount status
  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Initialize map
  useEffect(() => {
    // First clean up existing map
    if (map.current) {
      if (cleanupFnRef.current) {
        cleanupFnRef.current();
      }
      map.current.remove();
      map.current = null;
      setMapReady(false);
      sourcesReadyRef.current = false;
    }
    
    // Ensure component is still mounted
    if (!isMountedRef.current) {
      return;
    }
    
    const mapInitResult = initializeMap({
      mapContainer,
      setMapError,
      setMapReady,
      sourcesReadyRef,
      shouldShowDistanceLabels: showDistanceLabels
    });
    
    if (mapInitResult) {
      map.current = mapInitResult.map;
      const resizeObserver = mapInitResult.resizeObserver;
      cleanupFnRef.current = mapInitResult.cleanup;
      
      return () => {
        if (mapContainer.current) {
          resizeObserver.unobserve(mapContainer.current);
        }
        
        if (cleanupFnRef.current) {
          cleanupFnRef.current();
        }
        
        if (map.current) {
          try {
            map.current.remove();
          } catch (error) {
            console.error('Error removing map:', error);
          }
          map.current = null;
          setMapReady(false);
          sourcesReadyRef.current = false;
        }
      };
    }
  }, []); // Remove dependency to avoid reloading map

  // Toggle path line layer and distance label visibility based on mode
  useEffect(() => {
    if (!map.current || !mapReady || !sourcesReadyRef.current) return;
    
    // Set path visibility
    setPathVisibility(
      map.current, 
      mapReady, 
      showAutoPath, 
      showCustomPath
    );
    
    // Set distance label visibility
    setDistanceLabelsVisibility(
      map.current, 
      mapReady, 
      showDistanceLabels
    );
  }, [currentMode, mapReady, showAutoPath, showCustomPath, showDistanceLabels]);

  // Update location point data
  useEffect(() => {
    if (!isMountedRef.current) return;
    
    updateLocations({
      map: map.current,
      mapReady,
      sourcesReady: sourcesReadyRef.current,
      locations,
      startId
    });
  }, [locations, startId, mapReady]);

  // Update auto path
  useEffect(() => {
    if (!isMountedRef.current) return;
    
    updateAutoPath({
      map: map.current,
      mapReady,
      sourcesReady: sourcesReadyRef.current,
      autoPath,
      locations,
      shouldShowAutoPath: showAutoPath
    });
    
    // Update distance labels
    updateDistanceLabels({
      map: map.current,
      mapReady,
      sourcesReady: sourcesReadyRef.current,
      shouldShowDistanceLabels: showDistanceLabels,
      shouldShowAutoPath: showAutoPath,
      shouldShowCustomPath: showCustomPath,
      autoPath,
      customPath,
      locations
    });
  }, [autoPath, locations, mapReady, showAutoPath, showDistanceLabels, showCustomPath, customPath]);

  // Update custom path
  useEffect(() => {
    if (!isMountedRef.current) return;
    
    updateCustomPath({
      map: map.current,
      mapReady,
      sourcesReady: sourcesReadyRef.current,
      customPath,
      locations,
      shouldShowCustomPath: showCustomPath
    });
    
    // Update distance labels
    updateDistanceLabels({
      map: map.current,
      mapReady,
      sourcesReady: sourcesReadyRef.current,
      shouldShowDistanceLabels: showDistanceLabels,
      shouldShowAutoPath: showAutoPath,
      shouldShowCustomPath: showCustomPath,
      autoPath,
      customPath,
      locations
    });
  }, [customPath, locations, mapReady, showCustomPath, showDistanceLabels, showAutoPath, autoPath]);

  // Map click event listener - add new points
  useEffect(() => {
    if (!map.current || !mapReady || !sourcesReadyRef.current || !isMountedRef.current) return;
    
    const mapClickHandler = (e) => {
      handleMapClick(e, {
        currentMode,
        setupSubmode,
        locations,
        setLocations
      });
    };
    
    // Use service function to determine if map click to add points should be enabled
    if (isMapClickAddPointEnabled(currentMode, setupSubmode)) {
      map.current.on('click', mapClickHandler);
    } else {
      map.current.off('click', mapClickHandler);
    }
    
    return () => {
      if (map.current) {
        map.current.off('click', mapClickHandler);
      }
    };
  }, [currentMode, setupSubmode, locations, setLocations, mapReady]);

  // Click on existing marker points
  useEffect(() => {
    if (!map.current || !mapReady || !sourcesReadyRef.current || !isMountedRef.current) return;
    
    const pointClickHandler = (e) => {
      handleSelectPoint(e, {
        currentMode,
        locations,
        onMapPointSelect: mapPointSelectCallback
      });
    };
    
    // Use service function to determine if point selection is allowed
    if (isPointSelectionEnabled(currentMode) && mapPointSelectCallback) {
      map.current.on('click', POINTS_CIRCLE_LAYER, pointClickHandler);
    } else {
      map.current.off('click', POINTS_CIRCLE_LAYER, pointClickHandler);
    }
    
    return () => {
      if (map.current) {
        map.current.off('click', POINTS_CIRCLE_LAYER, pointClickHandler);
      }
    };
  }, [currentMode, locations, mapPointSelectCallback, mapReady]);

  // Render error state if map initialization failed
  if (mapError) {
    return (
      <div className="map-error">
        <h3>Error Loading Map</h3>
        <p>{mapError}</p>
      </div>
    );
  }

  // Get map container class name based on mode
  const mapContainerClassName = getMapContainerClassName(currentMode);

  return (
    <div className={mapContainerClassName}>
      <div ref={mapContainer} className="map-container" />
      {(hasAutoPaths || hasCustomPaths) && <Legend />}
    </div>
  );
} 