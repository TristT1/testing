import { useEffect } from 'react';
import { updateLocations } from '../MapMarkers';
import { updateAutoPath, updateCustomPath, setPathVisibility } from '../PathRenderer';
import { updateDistanceLabels, setDistanceLabelsVisibility } from '../DistanceLabels';

export const useMapData = ({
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
  currentMode
}) => {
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
}; 