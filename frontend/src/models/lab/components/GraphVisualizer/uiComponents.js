/**
 * @fileoverview Graph Visualization UI Components
 * 
 * This module provides React components for the user interface elements
 * of the graph visualization in the LogiSim laboratory environment.
 * It includes:
 * - Interactive help messages
 * - Visual guides for user actions
 * - Color-coded path legends
 * 
 * The components adapt their display based on:
 * - Current operation mode
 * - User interaction state
 * - Visible path types
 * 
 * @module uiComponents
 * @requires react
 */

import React from 'react';

/**
 * @typedef {Object} EditModeHelpProps
 * @property {string} mode - Current operation mode ('edit' or 'path')
 * @property {boolean} isCreatingEdge - Whether user is in edge creation state
 */

/**
 * Renders contextual help for edit mode operations
 * 
 * This component provides:
 * - Instructions for edge creation
 * - List of available operations
 * - Keyboard shortcuts
 * 
 * The display adapts based on the current user action:
 * - Shows edge creation guidance when creating an edge
 * - Shows general controls otherwise
 * 
 * Styling:
 * - Uses 'edit-mode-help' class for container
 * - Uses 'creating-edge-message' for edge creation state
 * - Uses 'edit-controls' for general controls
 * 
 * @component
 * @param {EditModeHelpProps} props - Component properties
 * @returns {JSX.Element|null} Help message component or null if not in edit mode
 * 
 * @example
 * // Show general edit mode help
 * <EditModeHelp mode="edit" isCreatingEdge={false} />
 * 
 * // Show edge creation help
 * <EditModeHelp mode="edit" isCreatingEdge={true} />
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
 * @typedef {Object} GraphLegendProps
 * @property {boolean} showUserPath - Whether user path is visible
 * @property {boolean} showShortestPath - Whether shortest path is visible
 */

/**
 * Renders a legend explaining graph path colors
 * 
 * This component provides a visual guide for:
 * - Shortest path representation
 * - User-created path representation
 * - Overlapping path segments
 * 
 * The legend dynamically shows/hides items based on:
 * - Presence of user path
 * - Presence of shortest path
 * - Presence of overlapping segments
 * 
 * Color Scheme:
 * - Shortest Path: Green (#4CAF50)
 * - User Path: Blue (#2196F3)
 * - Overlapping Path: Purple (#AA00FF)
 * 
 * Styling:
 * - Uses 'graph-legend' class for container
 * - Uses 'legend-title' for header
 * - Uses 'legend-items' for items container
 * - Uses 'legend-item' for individual items
 * 
 * @component
 * @param {GraphLegendProps} props - Component properties
 * @returns {JSX.Element} Legend component
 * 
 * @example
 * // Show legend with both paths
 * <GraphLegend showUserPath={true} showShortestPath={true} />
 * 
 * // Show legend with only shortest path
 * <GraphLegend showUserPath={false} showShortestPath={true} />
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