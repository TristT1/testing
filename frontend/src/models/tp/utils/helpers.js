// Various helper functions for the TP module
// Some of these might be used in other places too

export const formatDistance = (distance) => {
  if (!distance || distance === 0) return '0 km';
  if (distance < 1) return `${(distance * 1000).toFixed(0)} m`;
  return `${distance.toFixed(2)} km`;
};

export const formatCost = (cost) => {
  if (!cost || cost === 0) return '$0';
  return `$${cost.toFixed(2)}`;
};

// Check if a location is valid
export const isValidLocation = (location) => {
  return location && 
         typeof location.latitude === 'number' && 
         typeof location.longitude === 'number' &&
         !isNaN(location.latitude) && 
         !isNaN(location.longitude);
};

// Simple function to generate random colors for visualization
export const getRandomColor = () => {
  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FECA57', '#FF9FF3', '#54A0FF'];
  return colors[Math.floor(Math.random() * colors.length)];
};

// Quick and dirty function to calculate straight-line distance
// Note: This is NOT the same as the proper distance calculation in algorithms
export const quickDistance = (lat1, lng1, lat2, lng2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// Validate CSV data format
export const validateCsvData = (data) => {
  if (!Array.isArray(data) || data.length === 0) {
    return { valid: false, error: 'No data found' };
  }
  
  // Check if all required fields exist
  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    if (!row.latitude || !row.longitude || !row.name) {
      return { valid: false, error: `Row ${i + 1} missing required fields` };
    }
  }
  
  return { valid: true };
};
