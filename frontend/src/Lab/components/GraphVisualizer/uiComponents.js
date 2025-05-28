/**
 * UI Components for Graph Visualizer
 * This file contains UI elements used in the graph visualization interface,
 * such as help messages and guidance for user interactions.
 */
import React from 'react';

/**
 * Renders help message for edit mode
 * @param {string} mode - Current mode
 * @param {boolean} isCreatingEdge - Whether user is creating an edge
 * @returns {JSX.Element|null} Help message component or null
 */
export const renderEditModeHelp = (mode, isCreatingEdge) => {
  if (mode !== 'edit') return null;
  
  return (
    <div className="edit-mode-help">
      {isCreatingEdge ? (
        <div className="creating-edge-message">
          <p>Select a second node to create an edge, or press ESC to cancel.</p>
        </div>
      ) : (
        <div className="edit-controls">
          <ul>
            <li><strong>Double-click</strong> on empty space to add a node</li>
            <li><strong>Click</strong> on a node and then another to create an edge</li>
            <li><strong>Delete key</strong> to remove selected node/edge</li>
          </ul>
        </div>
      )}
    </div>
  );
};

/**
 * Renders graph legend explaining different line colors
 * @param {boolean} showUserPath - Whether user path is shown
 * @param {boolean} showShortestPath - Whether shortest path is shown
 * @returns {JSX.Element} Legend component
 */
export const renderGraphLegend = (showUserPath, showShortestPath) => {
  return (
    <div className="graph-legend">
      <div className="legend-title">Line Types</div>
      <div className="legend-items">
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#4CAF50' }}></div>
          <div className="legend-label">Shortest Path</div>
        </div>
        {showUserPath && (
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#2196F3' }}></div>
            <div className="legend-label">User Path</div>
          </div>
        )}
        {showUserPath && showShortestPath && (
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#AA00FF' }}></div>
            <div className="legend-label">Overlapping Path</div>
          </div>
        )}
      </div>
    </div>
  );
}; 