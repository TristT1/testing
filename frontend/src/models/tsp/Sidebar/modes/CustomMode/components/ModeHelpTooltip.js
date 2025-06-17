import React from 'react';
import '../../../styles/modes/customMode.css';

const ModeHelpTooltip = ({ onClose }) => {
  return (
    <div className="mode-help-overlay">
      <div className="mode-help-content">
        <h4>Custom Path Mode Help</h4>
        <button className="close-button" onClick={onClose}>×</button>
        <div className="help-text">
          <p><strong>Description:</strong> In this mode, you can manually create your own TSP tour by choosing the visiting order of all points.</p>
          <p><strong>How to use:</strong></p>
          <ol>
            <li>Make sure you have set up points and selected a start point in "Setup Points" mode</li>
            <li>The start point is automatically added as the first point in your path</li>
            <li>Click on remaining points in the order you want to visit them</li>
            <li>The map will display your path as you build it, showing connections between points</li>
            <li>Use "Undo Last Step" if you make a mistake and want to remove the last selected point</li>
            <li>When all points have been selected, click "Confirm Path" to finalize your tour</li>
            <li>The system will automatically complete the tour by returning to the start point</li>
          </ol>
          <p><strong>Key Features:</strong></p>
          <ul>
            <li><strong>Interactive Path Building:</strong> Create a tour by clicking points in sequence</li>
            <li><strong>Real-time Distance Calculation:</strong> See the total distance update as you add points</li>
            <li><strong>Visual Feedback:</strong> Path connections are shown on the map as you build your tour</li>
            <li><strong>Undo Functionality:</strong> Easily correct mistakes with the undo feature</li>
          </ul>
          <p><strong>Tips for Creating Efficient Routes:</strong></p>
          <ul>
            <li>Try to follow the "nearest neighbor" principle - visit the closest unvisited point</li>
            <li>Avoid crossing paths, as these often indicate inefficient routing</li>
            <li>Look for natural clusters of points and plan to visit them together</li>
            <li>Consider the entire shape of your tour - aim for a smooth, circular path when possible</li>
            <li>Compare your manual solution with the algorithm-generated path to learn optimization techniques</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ModeHelpTooltip; 