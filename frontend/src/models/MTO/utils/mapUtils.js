// Simple map utilities for VRP

export const pathToGeoJSON = (pathData) => {
  if (!pathData || !Array.isArray(pathData) || pathData.length < 2) {
    return {
      type: 'FeatureCollection',
      features: []
    };
  }

  const coordinates = pathData
    .filter(point => point && typeof point.lng === 'number' && typeof point.lat === 'number')
    .map(point => [point.lng, point.lat]);

  if (coordinates.length < 2) {
    return {
      type: 'FeatureCollection', 
      features: []
    };
  }

  return {
    type: 'FeatureCollection',
    features: [{
      type: 'Feature',
      geometry: {
        type: 'LineString',
        coordinates: coordinates
      },
      properties: {}
    }]
  };
};
