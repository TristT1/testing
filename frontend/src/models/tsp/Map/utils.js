// Calculate midpoint between two points
export const calculateMidpoint = (point1, point2) => {
  return [
    (point1[0] + point2[0]) / 2,
    (point1[1] + point2[1]) / 2
  ];
};

// Format distance display
export const formatDistance = (distance) => {
  if (distance < 1) {
    return `${(distance * 1000).toFixed(0)}m`;
  }
  return `${distance.toFixed(2)}km`;
};

// Convert degrees to radians
export const toRad = (x) => {
  return x * Math.PI / 180;
};

// Calculate spherical distance between two points (Haversine formula)
export const haversineDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth radius in kilometers
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const d = R * c;
  
  return d;
};

// Calculate total distance of entire path
export const calculatePathDistance = (path, locations) => {
  if (!path || path.length < 2 || !locations || locations.length === 0) {
    return 0;
  }
  
  let totalDistance = 0;
  
  for (let i = 0; i < path.length - 1; i++) {
    const current = locations.find(loc => loc.id === path[i]);
    const next = locations.find(loc => loc.id === path[i + 1]);
    
    if (current && next) {
      totalDistance += haversineDistance(
        current.latitude, 
        current.longitude, 
        next.latitude, 
        next.longitude
      );
    }
  }
  
  return totalDistance;
};

// Helper function to safely update data source
export const safeSetSourceData = (map, mapReady, sourcesReady, sourceId, data) => {
  if (!map || !mapReady || !sourcesReady) {
    console.log(`[DEBUG-MAP-UTILS] Cannot update source ${sourceId}: map or sources not ready`);
    return false;
  }
  
  try {
    console.log(`[DEBUG-MAP-UTILS] Updating source ${sourceId}:`, {
      dataType: data.type,
      hasGeometry: !!data.geometry,
      geometryType: data.geometry?.type,
      coordinatesLength: data.geometry?.coordinates?.length || 0,
      updateTime: new Date().toISOString()
    });
    
    const source = map.getSource(sourceId);
    if (source) {
      // Try force refreshing the source
      try {
        // First attempt: normal update
        source.setData(data);
        console.log(`[DEBUG-MAP-UTILS] Successfully updated source ${sourceId}`);
        return true;
      } catch (innerErr) {
        console.error(`[DEBUG-MAP-UTILS] Error in first update attempt for ${sourceId}:`, innerErr);
        
        // Second attempt: try with timeout
        setTimeout(() => {
          try {
            source.setData(data);
            console.log(`[DEBUG-MAP-UTILS] Successfully updated source ${sourceId} in delayed attempt`);
          } catch (delayedErr) {
            console.error(`[DEBUG-MAP-UTILS] Error in delayed update for ${sourceId}:`, delayedErr);
          }
        }, 100);
        
        return false;
      }
    } else {
      console.log(`[DEBUG-MAP-UTILS] Source ${sourceId} does not exist`);
    }
  } catch (err) {
    console.error(`[DEBUG-MAP-UTILS] Error updating data source ${sourceId}:`, err);
  }
  return false;
}; 