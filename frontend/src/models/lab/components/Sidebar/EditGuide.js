/**
 * @fileoverview Graph Editing Guide Component
 * 
 * This module provides the interface for graph editing operations
 * in the LogiSim laboratory environment. It includes:
 * - Editing instructions
 * - Graph operations
 * - Visual feedback
 * - File management
 * 
 * The component supports both basic graph editing operations
 * and advanced file management features.
 * 
 * @module EditGuide
 * @requires react
 */

import React from 'react';

/**
 * @typedef {Object} EditGuideProps
 * @property {Function} onNewGraph - Handler for creating a new empty graph
 * @property {Function} onSaveGraph - Handler for saving current graph to file
 * @property {Function} onLoadGraph - Handler for loading graph from file
 */

/**
 * Graph editing guide and operations component
 * 
 * This component provides the interface for editing and managing
 * graph structures in the laboratory environment. Features:
 * 
 * 1. Editing Instructions
 *    - Node creation/modification
 *    - Edge creation/modification
 *    - Element deletion
 * 
 * 2. Graph Operations
 *    - New graph creation
 *    - Graph saving
 *    - Graph loading
 * 
 * 3. Visual Feedback
 *    - Clear instructions
 *    - Operation buttons
 *    - Action feedback
 * 
 * 4. File Management
 *    - Save current graph
 *    - Load existing graph
 *    - Create new graph
 * 
 * Styling:
 * - Uses 'sidebar-section' for container
 * - Uses 'edit-instructions' for guide text
 * - Uses 'graph-operations' for operation controls
 * - Uses 'button-group' for action buttons
 * - Provides custom button styles:
 *   - New Graph: Green (#4CAF50)
 *   - Save Graph: Blue (#2196F3)
 *   - Load Graph: Orange (#FF9800)
 * 
 * @component
 * @param {EditGuideProps} props - Component properties
 * 
 * @example
 * return (
 *   <EditGuide
 *     onNewGraph={() => handleNewGraph()}
 *     onSaveGraph={() => handleSaveGraph()}
 *     onLoadGraph={() => handleLoadGraph()}
 *   />
 * );
 */
const EditGuide = ({ onNewGraph, onSaveGraph, onLoadGraph }) => {
  return (
    <div className="sidebar-section">
      <h3>Graph Editing Guide</h3>
      <div className="edit-instructions">
        <ul>
          <li><strong>Double-click empty area</strong>: Add new node</li>
          <li><strong>Click one node then another</strong>: Create edge</li>
          <li><strong>Double-click node</strong>: Edit node label</li>
          <li><strong>Double-click edge</strong>: Edit edge weight</li>
          <li><strong>Select and press Delete</strong>: Delete node or edge</li>
        </ul>
      </div>
      
      <div className="graph-operations">
        <h3>Graph Operations</h3>
        <div className="button-group" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button 
            className="btn btn-primary" 
            onClick={onNewGraph}
            style={{ padding: '8px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            title="Create a new empty graph"
          >
            New Graph
          </button>
          <button 
            className="btn btn-success" 
            onClick={onSaveGraph}
            style={{ padding: '8px', backgroundColor: '#2196F3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            title="Save current graph to file"
          >
            Save Graph
          </button>
          <button 
            className="btn btn-info" 
            onClick={onLoadGraph}
            style={{ padding: '8px', backgroundColor: '#FF9800', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            title="Load graph from file"
          >
            Load Graph
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditGuide; 