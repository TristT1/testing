// Manual path creation component for lab

import React, { useState } from 'react';

// Help overlay for manual path creation
const ManualPathHelp = ({ onClose }) => {
  return (
    <div className="help-overlay">
      <div className="help-content">
        <h4>Manual Path Help</h4>
        <button className="close-button" onClick={onClose}>×</button>
        <div className="help-text">
          <p>Create your own path by clicking nodes in the graph.</p>
          
          <p><strong>Steps:</strong></p>
          <ol>
            <li>Switch to View Mode</li>
            <li>Click nodes to build your path</li>
            <li>Use "Undo" or "Reset" to modify</li>
          </ol>
        </div>
      </div>
    </div>
  );
};


const ManualPathSection = ({ userPath, userCost, handleResetManual }) => {
  // State for help overlay visibility
  const [showHelp, setShowHelp] = useState(false);
  
  /**
   * Toggles help overlay visibility
   * Controls the display of the comprehensive help documentation
   */
  const toggleHelp = () => {
    setShowHelp(!showHelp);
  };
  
  /**
   * Handles removal of the last node in the path
   * Triggers the reset handler with a special flag for undo operation
   */
  const handleUndoLastNode = () => {
    // We'll implement this in the parent component
    // For now, just call handleResetManual with a special flag
    if (typeof handleResetManual === 'function' && userPath.length > 0) {
      handleResetManual('undo_last');
    }
  };
  
  return (
    <div className="sidebar-section">
      <div className="section-header">
        <h3>Manual Path</h3>
        <button 
          className="help-button"
          onClick={toggleHelp}
          title="Show help information"
        >
          ?
        </button>
      </div>
      
      {showHelp && <ManualPathHelp onClose={toggleHelp} />}
      
      <div>
        <p>Current Path: {userPath.length > 0 ? userPath.join(' → ') : 'No path selected'}</p>
        <p>Total Distance: {userCost}</p>
        <div className="button-row">
          <button 
            onClick={handleUndoLastNode} 
            className="secondary"
            disabled={userPath.length <= 1}
            title="Remove the last node from your path"
          >
            Undo Last Node
          </button>
          <button 
            onClick={() => handleResetManual()} 
            className="reset"
            disabled={userPath.length === 0}
          >
            Reset Path
          </button>
        </div>
      </div>
    </div>
  );
};

export default ManualPathSection; 