import { useState, useRef, useEffect } from 'react';
import { initializeMap } from '../MapInitializer';

/**
 * Custom hook to manage map state
 * Handles map initialization, cleanup, and state management
 * 
 * @param {boolean} showDistanceLabels - Flag to indicate if distance labels should be shown
 * @returns {Object} Map state and references
 */
export const useMapState = (showDistanceLabels) => {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const [mapError, setMapError] = useState(null);
  const [mapReady, setMapReady] = useState(false);
  const sourcesReadyRef = useRef(false); // Track if data sources are ready
  const cleanupFnRef = useRef(null); // Store cleanup function reference
  
  // Track component mount status
  const isMountedRef = useRef(true);
  
  // Handle component mount/unmount
  useEffect(() => {
    isMountedRef.current = true;
    
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Initialize map
  useEffect(() => {
    // Add debug logs
    console.log('[DEBUG-MAP-STATE] Initializing map with showDistanceLabels:', showDistanceLabels);
    console.log('[DEBUG-MAP-STATE] Map container exists:', !!mapContainer.current);
    console.log('[DEBUG-MAP-STATE] Current map instance:', !!map.current);

    // First clean up existing map
    if (map.current) {
      console.log('[DEBUG-MAP-STATE] Cleaning up existing map');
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
      console.log('[DEBUG-MAP-STATE] Component unmounted, skipping initialization');
      return;
    }
    
    // Ensure mapContainer is attached to DOM
    if (!mapContainer.current) {
      console.log('[DEBUG-MAP-STATE] Map container not ready, deferring initialization');
      return;
    }
    
    console.log('[DEBUG-MAP-STATE] Starting map initialization');
    const mapInitResult = initializeMap({
      mapContainer,
      setMapError,
      setMapReady,
      sourcesReadyRef,
      shouldShowDistanceLabels: showDistanceLabels
    });
    
    if (mapInitResult) {
      console.log('[DEBUG-MAP-STATE] Map successfully initialized');
      map.current = mapInitResult.map;
      const resizeObserver = mapInitResult.resizeObserver;
      cleanupFnRef.current = mapInitResult.cleanup;
      
      return () => {
        console.log('[DEBUG-MAP-STATE] Cleaning up map on effect cleanup');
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
    } else {
      console.log('[DEBUG-MAP-STATE] Map initialization failed');
      setMapError('Failed to initialize map');
    }
  }, [showDistanceLabels]); // Include showDistanceLabels dependency to reinitialize map when it changes

  return {
    mapContainer,
    map,
    mapError,
    mapReady,
    sourcesReadyRef,
    isMountedRef
  };
}; 