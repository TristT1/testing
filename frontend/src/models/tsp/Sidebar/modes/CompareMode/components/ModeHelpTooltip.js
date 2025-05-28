import React from 'react';
import '../../../styles/modes/compareMode.css';

// Mode help tooltip component
const ModeHelpTooltip = ({ onClose }) => {
  return (
    <div className="mode-help-overlay">
      <div className="mode-help-content">
        <h4>Compare Paths Mode Help</h4>
        <button className="close-button" onClick={onClose}>×</button>
        <div className="help-text">
          <p><strong>Description:</strong> This mode allows you to compare your manually created tour with the algorithm-generated solution to understand routing efficiency.</p>
          <p><strong>How to use:</strong></p>
          <ol>
            <li>First create paths in both "Custom Path" and "Auto Path" modes</li>
            <li>Switch to Compare Mode to see a side-by-side comparison of both solutions</li>
            <li>Review the total distances, point sequences, and efficiency differences</li>
            <li>The comparison will highlight which solution is more efficient (with percentage difference)</li>
            <li>Click "Show Detailed Comparison" to see a segment-by-segment analysis</li>
            <li>The map will display both paths simultaneously for visual comparison</li>
          </ol>
          <p><strong>Key Features:</strong></p>
          <ul>
            <li><strong>Performance Analysis:</strong> Precise measurement of which path is shorter</li>
            <li><strong>Percentage Difference:</strong> Clear indication of the efficiency gap between solutions</li>
            <li><strong>Visual Comparison:</strong> See both paths on the map with different colors</li>
            <li><strong>Segment Breakdown:</strong> Detailed analysis of each path segment</li>
          </ul>
          <p><strong>Learning Opportunities:</strong></p>
          <ul>
            <li><strong>Routing Patterns:</strong> Identify what makes certain routes more efficient</li>
            <li><strong>Common Mistakes:</strong> Spot inefficient segments in your manual solution</li>
            <li><strong>Algorithm Insight:</strong> Understand how optimization algorithms approach the TSP problem</li>
            <li><strong>Improvement Strategies:</strong> Learn techniques to create better manual solutions in the future</li>
          </ul>
          <p><strong>Optimization Tips:</strong></p>
          <ul>
            <li>Look for crossing paths in the less efficient solution - these are almost always suboptimal</li>
            <li>Pay attention to how the algorithm handles clusters of points</li>
            <li>Note that the theoretically optimal solution to TSP is computationally difficult, so even algorithms may not find the absolute best path</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ModeHelpTooltip; 