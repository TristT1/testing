/**
 * Mode Selector Component
 * Provides mode switching between view and edit modes,
 * with descriptions and reset functionality for the graph.
 */
import React, { useState } from 'react';

/**
 * Help information component for mode selection
 */
const ModeSelectorHelp = ({ onClose }) => {
  return (
    <div className="help-overlay">
      <div className="help-content">
        <h4>Operation Mode Help</h4>
        <button className="close-button" onClick={onClose}>×</button>
        <div className="help-text">
          <p><strong>Description:</strong> Choose between View Mode for exploring and analyzing the graph, and Edit Mode for modifying the graph structure.</p>
          
          <p><strong>View Mode:</strong></p>
          <p>This mode allows you to analyze and work with an existing graph without modifying its structure.</p>
          <ul>
            <li><strong>Path Creation:</strong> Click nodes in sequence to build a manual path</li>
            <li><strong>Shortest Path:</strong> Calculate optimal routes between any two nodes</li>
            <li><strong>Performance Analysis:</strong> Compare your manual path with algorithm-generated shortest paths</li>
            <li><strong>Algorithm Visualization:</strong> View step-by-step execution of pathfinding algorithms</li>
          </ul>
          
          <p><strong>Edit Mode:</strong></p>
          <p>This mode allows you to create and modify the graph structure.</p>
          <ul>
            <li><strong>Add Nodes:</strong> Double-click on empty space to create new nodes</li>
            <li><strong>Create Edges:</strong> Click one node then another to create a weighted connection</li>
            <li><strong>Edit Properties:</strong> Double-click nodes/edges to change labels and weights</li>
            <li><strong>Delete Elements:</strong> Select a node or edge and press the Delete key</li>
            <li><strong>Reset Graph:</strong> Return the graph to its initial state</li>
          </ul>
          
          <p><strong>Key Concepts:</strong></p>
          <ul>
            <li><strong>Nodes:</strong> Represent locations or points in the graph</li>
            <li><strong>Edges:</strong> Connections between nodes with weights (distances)</li>
            <li><strong>Weights:</strong> Numerical values representing distance or cost</li>
            <li><strong>Path:</strong> A sequence of connected nodes</li>
          </ul>
          
          <p><strong>Tips:</strong></p>
          <ul>
            <li>Create a graph structure in Edit Mode before switching to View Mode for analysis</li>
            <li>Use meaningful node labels to make your graph easier to understand</li>
            <li>Assign realistic weights to edges based on actual distances or costs</li>
            <li>Save your graph for future use after making significant changes</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

/**
 * Mode selection section with mode descriptions and reset option
 * @param {Object} props - Component properties
 * @param {string} props.mode - Current mode
 * @param {Object} props.modes - Available modes
 * @param {Function} props.onModeChange - Handler for mode change
 * @param {Function} props.handleResetGraph - Handler for graph reset
 */
const ModeSelector = ({ mode, modes, onModeChange, handleResetGraph }) => {
  const [showHelp, setShowHelp] = useState(false);
  
  const toggleHelp = () => {
    setShowHelp(!showHelp);
  };
  
  return (
    <div className="sidebar-section">
      <div className="section-header">
        <h3>Operation Mode</h3>
        <button 
          className="help-button"
          onClick={toggleHelp}
          title="Show help information"
        >
          ?
        </button>
      </div>
      
      {showHelp && <ModeSelectorHelp onClose={toggleHelp} />}
      
      <div className="mode-toggle">
        <button 
          className={`mode-button ${mode === modes.VIEW ? 'active' : ''}`}
          onClick={() => onModeChange(modes.VIEW)}
        >
          View Mode
        </button>
        <button 
          className={`mode-button ${mode === modes.EDIT ? 'active' : ''}`}
          onClick={() => onModeChange(modes.EDIT)}
        >
          Edit Mode
        </button>
      </div>
      
      {mode === modes.EDIT && (
        <button 
          onClick={handleResetGraph} 
          className="reset"
          style={{ marginTop: '10px' }}
        >
          Reset Graph
        </button>
      )}
    </div>
  );
};

export default ModeSelector; 