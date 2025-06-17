import React from 'react';
// Path display styles are already imported in unified styles
// No need to import './PathDisplay.css' separately

/**
 * Path Legend Component
 * Displays descriptions for different types of paths
 */
const Legend = ({ 
  hasAutoPaths = false, 
  hasCustomPaths = false,
  vehiclePaths = null  // Add vehicle path data
}) => {
  // Check if there are paths to display, used for showing legend
  const showLegend = hasAutoPaths || hasCustomPaths;
  // Determine if there are multiple vehicle paths - better detection
  const hasMultipleVehicles = vehiclePaths && 
                              Array.isArray(vehiclePaths) && 
                              vehiclePaths.length > 1;

  if (!showLegend) return null;

  // Log legend rendering information to console
  console.log("VRP Legend Rendering:", {
    hasAutoPaths,
    hasCustomPaths,
    hasMultipleVehicles,
    vehicleCount: vehiclePaths ? vehiclePaths.length : 0
  });

  return (
    <div className="path-legend">
      {/* Algorithm path legend */}
      {hasAutoPaths && (
        <div className="legend-item">
          <div className="legend-line auto"></div>
          <span>Auto Path (Algorithm Solution)</span>
        </div>
      )}
      
      {/* Custom path - Single vehicle */}
      {hasCustomPaths && !hasMultipleVehicles && (
        <div className="legend-item">
          <div className="legend-line custom"></div>
          <span>Custom Path (Manual Planning)</span>
        </div>
      )}
      
      {/* Multi-vehicle path legend */}
      {hasCustomPaths && hasMultipleVehicles && (
        <>
          <div className="legend-section-title">Vehicle Paths:</div>
          {vehiclePaths.map((vehicle, index) => (
            <div key={`vehicle-${vehicle.id || index}`} className="legend-item">
              <div 
                className="legend-line" 
                style={{ 
                  backgroundColor: vehicle.color || '#FF5722',
                  // No longer using dashed lines, only solid lines
                  borderTop: 'none',
                  height: '3px'
                }}
              ></div>
              <span>
                Vehicle {vehicle.id || index + 1}
                {vehicle.pathLength || vehicle.distance ? 
                  ` (${vehicle.pathLength || 0} points, ${vehicle.distance || 0}km)` : ''}
              </span>
            </div>
          ))}
          <div className="legend-section-info">
            Total {vehiclePaths.length} vehicles, Total distance: 
            {vehiclePaths.reduce((sum, v) => sum + (parseFloat(v.distance) || 0), 0).toFixed(2)}km
          </div>
        </>
      )}
    </div>
  );
};

export default Legend; 