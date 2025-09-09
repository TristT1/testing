import React from 'react';
import '../../../styles/modes/customMode.css';

const ModeHelpTooltip = ({ onClose }) => {
  return (
    <div className="mode-help-overlay">
      <div className="mode-help-content">
        <h4>Transport Problem – Custom Mode</h4>
        <button className="close-button" onClick={onClose}>×</button>

        <div className="help-text">
          <p><strong>What this does:</strong> Build a Transportation Problem instance on the map. You add <em>Supply</em> and <em>Demand</em> points with quantities, then solve it with VAM+MODI using real-road distances.</p>

          <p><strong>How to use:</strong></p>
          <ol>
            <li>In the top controls, type a <strong>Quantity</strong> (this becomes the default for new points).</li>
            <li>Use the toggle to choose <strong>Add: Supply</strong> or <strong>Add: Demand</strong>.</li>
            <li><strong>Click the map</strong> to place the point. Repeat as needed for both sides.</li>
            <li>Adjust quantities or delete points in the <strong>Location Points</strong> list if required.</li>
            <li>When you have at least one Supply and one Demand, click <strong>Calculate</strong>.</li>
          </ol>

          <p><strong>What you’ll see:</strong></p>
          <ul>
            <li><strong>Total Cost</strong> computed from OSM road distances (cost metric: length).</li>
            <li>An <strong>allocation matrix</strong> showing shipped amounts from each supply to each demand.</li>
            <li>(Optional) <strong>Routes</strong> for the shipped flows when available.</li>
          </ul>

          <p><strong>Tips:</strong></p>
          <ul>
            <li>Try to keep <strong>total supply ≈ total demand</strong> for realistic scenarios (the solver can auto-balance with a dummy if they differ).</li>
            <li>Use the toggle to quickly switch between adding Supply and Demand points.</li>
            <li>You can edit quantities later in the list; re-run <strong>Solve</strong> to update results.</li>
            <li>Make sure you have map points in the correct area (e.g., Melbourne) for meaningful distances.</li>
          </ul>

          <p className="selection-hint"><em>Need CSVs or auto-generation? Use the “Setup Points” or “Auto Path” tabs.</em></p>
        </div>
      </div>
    </div>
  );
};

export default ModeHelpTooltip;
