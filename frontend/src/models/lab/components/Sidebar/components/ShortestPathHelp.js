import React from 'react';

// Help component for shortest path calculation
const ShortestPathHelp = ({ onClose }) => {
  return (
    <div className="help-overlay">
      <div className="help-content">
        <h4>Shortest Path Help</h4>
        <button className="close-button" onClick={onClose}>×</button>
        <div className="help-text">
          <p>Find the shortest path between two nodes using graph algorithms.</p>
          
          <p><strong>Steps:</strong></p>
          <ol>
            <li>Enter start and end node IDs</li>
            <li>Select algorithm and click "Calculate"</li>
            <li>View results and use "Show" for step visualization</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default ShortestPathHelp; 