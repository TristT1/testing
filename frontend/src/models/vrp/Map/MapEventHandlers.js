import { POINTS_CIRCLE_LAYER } from './constants';
import { handleMapClick, handleSelectPoint } from './MapMarkers';

/**
 * Create and attach map click event handler
 */
export const createMapClickHandler = (
  map, 
  locations, 
  currentMode, 
  setupSubmode, 
  setLocations
) => {
  return (e) => {
    // Don't handle clicks if map isn't loaded
    if (!map || !map.loaded()) return;
    
    // Call map click handler from MapMarkers
    handleMapClick(e, {
      map,
      locations,
      currentMode,
      setupSubmode,
      setLocations
    });
  };
};

/**
 * Create and attach point click event handler
 */
export const createPointClickHandler = (
  map, 
  locations, 
  startId, 
  currentMode, 
  setStartId, 
  onMapPointSelect
) => {
  // Log when creating click handler
  console.log(`[DEBUG-MAP] Creating point click handler: mode=${currentMode}, hasCallback=${!!onMapPointSelect}, callbackType=${typeof onMapPointSelect}`);
  
  if (currentMode === 'Custom Path' && !onMapPointSelect) {
    console.warn('[DEBUG-MAP] Warning: Creating point click handler for Custom Path mode without callback!');
  }
  
  return (e) => {
    // Don't handle clicks if map isn't loaded
    if (!map || !map.loaded()) {
      console.log('[DEBUG-MAP] Map not loaded, ignoring click');
      return;
    }
    
    console.log(`[DEBUG-MAP] Point click detected in mode: ${currentMode}`);
    
    // Get features at click point
    const features = map.queryRenderedFeatures(e.point, {
      layers: [POINTS_CIRCLE_LAYER]
    });
    
    console.log(`[DEBUG-MAP] Found ${features.length} features at click point`);
    
    // If clicked on a point
    if (features.length > 0) {
      // Get point ID from feature properties
      const pointId = features[0].properties.id;
      console.log(`[DEBUG-MAP] Clicked on point with ID: ${pointId}`);
      
      // Perform detailed callback validation
      if (onMapPointSelect) {
        const callbackType = typeof onMapPointSelect;
        console.log(`[DEBUG-MAP] onMapPointSelect callback exists: typeof=${callbackType}`);
        
        if (callbackType !== 'function') {
          console.error(`[DEBUG-MAP] Invalid callback type: expected function, got ${callbackType}`);
          return;
        }
      } else {
        console.warn(`[DEBUG-MAP] onMapPointSelect callback is ${onMapPointSelect}`);
        
        // Extra callback verification for debugging
        if (currentMode === 'Custom Path') {
          console.error('[DEBUG-MAP] No point selection callback available in Custom Path mode');
          return; // Early return if no callback in Custom Path mode
        }
      }
      
      // Call point selection handler with detailed parameters
      handleSelectPoint({
        map,
        pointId,
        locations,
        startId,
        currentMode,
        setStartId,
        onMapPointSelect
      });
    }
  };
}; 