/**
 * Edit Guide Component
 * Provides instructions and controls for graph editing operations,
 * including node/edge creation, modification, and graph file operations.
 */
import React from 'react';

/**
 * Edit guide component with instructions and graph operation buttons
 * @param {Object} props - Component properties
 * @param {Function} props.onNewGraph - Handler for creating new graph
 * @param {Function} props.onSaveGraph - Handler for saving graph
 * @param {Function} props.onLoadGraph - Handler for loading graph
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
          >
            New Graph
          </button>
          <button 
            className="btn btn-success" 
            onClick={onSaveGraph}
            style={{ padding: '8px', backgroundColor: '#2196F3', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            Save Graph
          </button>
          <button 
            className="btn btn-info" 
            onClick={onLoadGraph}
            style={{ padding: '8px', backgroundColor: '#FF9800', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            Load Graph
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditGuide; 