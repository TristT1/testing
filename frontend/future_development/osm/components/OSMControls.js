/**
 * OSM Control Panel Component
 * Provides OpenStreetMap related functionality user interface
 */

import React from 'react';
import './OSMControls.css';

const OSMControls = ({
  loading,
  error,
  showRoadNetwork,
  onLoadRoadNetwork,
  onToggleRoadNetwork,
  onClearRoadNetwork
}) => {
  return (
    <div className="osm-controls">
      <div className="osm-controls-header">
        <h4>OpenStreetMap Road Network</h4>
      </div>

      <div className="osm-controls-content">
        
        {/* Road Network Loading */}
        <div className="osm-section">
          <div className="osm-section-header">
            <h5>Road Network Data</h5>
          </div>
          
          <div className="osm-actions">
            <button
              onClick={onLoadRoadNetwork}
              disabled={loading}
              className="btn btn-primary btn-sm"
            >
              {loading ? 'Loading...' : 'Load Road Network'}
            </button>
            
            <button
              onClick={onClearRoadNetwork}
              className="btn btn-secondary btn-sm"
            >
              Clear Roads
            </button>
          </div>

          {error && (
            <div className="osm-error">
              Loading failed: {error}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default OSMControls;
