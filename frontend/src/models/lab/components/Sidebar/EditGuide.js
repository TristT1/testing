// Graph editing guide component for lab

import React from 'react';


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