/**
 * @fileoverview Manual Path Creation Section Component
 * 
 * This module provides the interface for manual path creation and
 * management in the LogiSim laboratory environment. It includes:
 * - Path display and visualization
 * - Path manipulation controls
 * - Interactive help system
 * - Cost tracking
 * 
 * The component supports both path creation and modification,
 * with comprehensive help documentation for users.
 * 
 * @module ManualPathSection
 * @requires react
 */

import React, { useState } from 'react';

/**
 * @typedef {Object} ManualPathHelpProps
 * @property {Function} onClose - Help overlay close handler
 */

/**
 * Help information overlay for manual path creation
 * 
 * This component provides comprehensive documentation about
 * manual path creation features and best practices. It includes:
 * - Usage instructions
 * - Key features
 * - Path constraints
 * - Efficiency tips
 * 
 * Styling:
 * - Uses 'help-overlay' for modal container
 * - Uses 'help-content' for content wrapper
 * - Uses 'help-text' for documentation
 * - Provides close button with 'close-button' class
 * 
 * @component
 * @param {ManualPathHelpProps} props - Component properties
 * 
 * @example
 * return (
 *   <ManualPathHelp onClose={() => setShowHelp(false)} />
 * );
 */
const ManualPathHelp = ({ onClose }) => {
  return (
    <div className="help-overlay">
      <div className="help-content">
        <h4>Manual Path Help</h4>
        <button className="close-button" onClick={onClose}>×</button>
        <div className="help-text">
          <p><strong>Description:</strong> In this section, you can create your own path through the graph and see how efficient your route is compared to the optimal solution.</p>
          
          <p><strong>How to use:</strong></p>
          <ol>
            <li>Ensure you are in View Mode to enable path creation</li>
            <li>Click on any node in the graph to start your path</li>
            <li>Continue clicking nodes in the order you want to visit them</li>
            <li>Your path will be displayed on the graph with blue connections</li>
            <li>The path sequence and total distance will update automatically</li>
            <li>You can use "Undo Last Node" to remove the most recently added node</li>
            <li>Use "Reset Path" to clear your entire path and start over</li>
          </ol>
          
          <p><strong>Key Features:</strong></p>
          <ul>
            <li><strong>Interactive Path Building:</strong> Create a path by clicking nodes in sequence</li>
            <li><strong>Real-time Feedback:</strong> See the total distance update as you add nodes</li>
            <li><strong>Visual Representation:</strong> Your path is highlighted on the graph</li>
            <li><strong>Undo Functionality:</strong> Easily correct mistakes by removing the last node</li>
          </ul>
          
          <p><strong>Path Constraints:</strong></p>
          <ul>
            <li>You can only add nodes that are <em>directly connected</em> to the last node in your path</li>
            <li>The path must follow existing edges in the graph</li>
            <li>The weight of each edge contributes to the total path distance</li>
            <li>You can visit the same node multiple times if needed</li>
          </ul>
          
          <p><strong>Tips for Efficient Paths:</strong></p>
          <ul>
            <li>Consider the edge weights when choosing your route</li>
            <li>Avoid unnecessary detours or backtracking</li>
            <li>Look for shorter alternative routes between key points</li>
            <li>After creating your path, compare it with the algorithm's solution in the Comparison section</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

/**
 * @typedef {Object} ManualPathSectionProps
 * @property {Array<number>} userPath - Sequence of node IDs in user's path
 * @property {number} userCost - Total cost/distance of user's path
 * @property {Function} handleResetManual - Path reset handler
 */

/**
 * Manual path creation and management component
 * 
 * This component provides the interface for creating and managing
 * manual paths through the graph. Features:
 * 
 * 1. Path Display
 *    - Current path sequence
 *    - Total path distance
 *    - Visual node sequence
 * 
 * 2. Path Controls
 *    - Undo last node
 *    - Reset entire path
 *    - Interactive help
 * 
 * 3. Real-time Updates
 *    - Path visualization
 *    - Distance calculation
 *    - Validation feedback
 * 
 * Styling:
 * - Uses 'sidebar-section' for container
 * - Uses 'section-header' for title area
 * - Uses 'button-row' for control buttons
 * - Provides 'secondary' and 'reset' button styles
 * 
 * @component
 * @param {ManualPathSectionProps} props - Component properties
 * 
 * @example
 * return (
 *   <ManualPathSection
 *     userPath={[1, 2, 3, 4]}
 *     userCost={15}
 *     handleResetManual={(type) => handleReset(type)}
 *   />
 * );
 */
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