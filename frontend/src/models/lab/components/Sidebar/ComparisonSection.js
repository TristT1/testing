/**
 * @fileoverview Path Comparison Section Component
 * 
 * This module provides the interface for comparing manually created
 * paths with algorithm-generated shortest paths in the LogiSim
 * laboratory environment. It includes:
 * - Step-by-step comparison
 * - Cost analysis
 * - Visual feedback
 * - Learning resources
 * 
 * The component supports detailed path analysis and provides
 * comprehensive help documentation for users.
 * 
 * @module ComparisonSection
 * @requires react
 */

import React, { useState } from 'react';

/**
 * @typedef {Object} ComparisonHelpProps
 * @property {Function} onClose - Help overlay close handler
 */

/**
 * Help information overlay for path comparison
 * 
 * This component provides comprehensive documentation about
 * path comparison features and analysis techniques. It includes:
 * - Usage instructions
 * - Column explanations
 * - Learning opportunities
 * - Analysis tips
 * 
 * Styling:
 * - Uses 'help-overlay' for modal container
 * - Uses 'help-content' for content wrapper
 * - Uses 'help-text' for documentation
 * - Provides close button with 'close-button' class
 * 
 * @component
 * @param {ComparisonHelpProps} props - Component properties
 * 
 * @example
 * return (
 *   <ComparisonHelp onClose={() => setShowHelp(false)} />
 * );
 */
const ComparisonHelp = ({ onClose }) => {
  return (
    <div className="help-overlay">
      <div className="help-content">
        <h4>Comparison Help</h4>
        <button className="close-button" onClick={onClose}>×</button>
        <div className="help-text">
          <p><strong>Description:</strong> This section allows you to compare your manually created path with the algorithm-generated shortest path to understand routing efficiency differences.</p>
          
          <p><strong>How to use:</strong></p>
          <ol>
            <li>First create a manual path by clicking on nodes in the graph</li>
            <li>Then calculate a shortest path using the Shortest Path section</li>
            <li>The comparison table will automatically show both paths side by side</li>
            <li>Review the step-by-step progression and costs for each path</li>
            <li>Compare the total distances at the bottom of the table</li>
            <li>Use "Reset All" to clear both paths and start over</li>
          </ol>
          
          <p><strong>Table Columns Explained:</strong></p>
          <ul>
            <li><strong>Step:</strong> The sequential position in the path</li>
            <li><strong>Your Path:</strong> The node ID at this step in your manual path</li>
            <li><strong>Your Cost:</strong> The distance between this node and the previous one in your path</li>
            <li><strong>System Path:</strong> The node ID at this step in the algorithm's path</li>
            <li><strong>System Cost:</strong> The distance between this node and the previous one in the algorithm's path</li>
          </ul>
          
          <p><strong>Learning Opportunities:</strong></p>
          <ul>
            <li><strong>Decision Analysis:</strong> See exactly where your routing decisions differed from the optimal solution</li>
            <li><strong>Cost Impact:</strong> Identify which specific steps contributed to higher total distance</li>
            <li><strong>Alternative Routes:</strong> Discover more efficient paths between the same points</li>
            <li><strong>Algorithm Insights:</strong> Understand how pathfinding algorithms make optimal decisions</li>
          </ul>
          
          <p><strong>Tips for Analysis:</strong></p>
          <ul>
            <li>Look for steps where your path has significantly higher costs than the system's path</li>
            <li>Pay attention to different node sequences that lead to the same destinations</li>
            <li>Consider how the algorithm prioritizes shorter edges over seemingly direct routes</li>
            <li>Use these insights to improve your future manual path creation strategies</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

/**
 * @typedef {Object} ComparisonRow
 * @property {number} step - Step number in sequence
 * @property {number|string} userNode - Node ID in user path
 * @property {number} userCostStep - Cost for this step in user path
 * @property {number|string} systemNode - Node ID in system path
 * @property {number} systemCostStep - Cost for this step in system path
 */

/**
 * @typedef {Object} ComparisonSectionProps
 * @property {Array<ComparisonRow>} comparisonRows - Step-by-step comparison data
 * @property {number} userCost - Total cost of user path
 * @property {number} shortestCost - Total cost of shortest path
 * @property {Function} handleResetAll - Handler for resetting all paths
 */

/**
 * Path comparison and analysis component
 * 
 * This component provides the interface for comparing and analyzing
 * different paths through the graph. Features:
 * 
 * 1. Path Comparison
 *    - Step-by-step analysis
 *    - Cost breakdown
 *    - Total distance comparison
 * 
 * 2. Visual Feedback
 *    - Tabular data display
 *    - Cost highlighting
 *    - Clear data organization
 * 
 * 3. Analysis Tools
 *    - Comprehensive help
 *    - Learning resources
 *    - Reset functionality
 * 
 * 4. Educational Features
 *    - Decision point analysis
 *    - Cost impact visualization
 *    - Algorithm behavior insights
 * 
 * Styling:
 * - Uses 'sidebar-section' for container
 * - Uses 'section-header' for title area
 * - Uses 'comparison-table' for data display
 * - Provides 'reset' button styling
 * 
 * @component
 * @param {ComparisonSectionProps} props - Component properties
 * 
 * @example
 * return (
 *   <ComparisonSection
 *     comparisonRows={[
 *       {
 *         step: 1,
 *         userNode: 1,
 *         userCostStep: 0,
 *         systemNode: 1,
 *         systemCostStep: 0
 *       },
 *       {
 *         step: 2,
 *         userNode: 3,
 *         userCostStep: 5,
 *         systemNode: 2,
 *         systemCostStep: 3
 *       }
 *     ]}
 *     userCost={15}
 *     shortestCost={12}
 *     handleResetAll={resetPaths}
 *   />
 * );
 */
const ComparisonSection = ({ comparisonRows, userCost, shortestCost, handleResetAll }) => {
  // State for help overlay visibility
  const [showHelp, setShowHelp] = useState(false);
  
  /**
   * Toggles help overlay visibility
   * Controls the display of the comprehensive help documentation
   */
  const toggleHelp = () => {
    setShowHelp(!showHelp);
  };
  
  return (
    <div className="sidebar-section">
      <div className="section-header">
        <h3>Comparison</h3>
        <button 
          className="help-button"
          onClick={toggleHelp}
          title="Show help information"
        >
          ?
        </button>
      </div>
      
      {showHelp && <ComparisonHelp onClose={toggleHelp} />}
      
      <button 
        onClick={handleResetAll} 
        className="reset"
        disabled={comparisonRows.length === 0}
        style={{ marginBottom: '10px' }}
      >
        Reset All
      </button>
      <table className="comparison-table">
        <thead>
          <tr>
            <th>Step</th>
            <th>Your Path</th>
            <th>Your Cost</th>
            <th>System Path</th>
            <th>System Cost</th>
          </tr>
        </thead>
        <tbody>
          {comparisonRows.map((row) => (
            <tr key={row.step}>
              <td>{row.step}</td>
              <td>{row.userNode}</td>
              <td>{row.userCostStep}</td>
              <td>{row.systemNode}</td>
              <td>{row.systemCostStep}</td>
            </tr>
          ))}
          <tr style={{ fontWeight: 'bold' }}>
            <td colSpan={2}>Total</td>
            <td>{userCost}</td>
            <td></td>
            <td>{shortestCost}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default ComparisonSection; 