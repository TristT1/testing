import React from 'react';
import '../../../styles/modes/autoMode.css';

/**
 * Algorithm details display component
 * 
 * @param {Object} props
 * @param {Object} props.algorithmInfo - Current algorithm information object
 * @param {boolean} props.isLoading - Loading state for algorithm info
 * @returns {JSX.Element}
 */
const AlgorithmDetails = ({ algorithmInfo, isLoading }) => {
  if (isLoading) {
    return <p>Loading algorithm information...</p>;
  }

  return (
    <div className="algorithm-details">
      <h5>{algorithmInfo.name}</h5>
      <p className="algorithm-description">{algorithmInfo.description}</p>

      {algorithmInfo.time_complexity && (
        <div className="algorithm-complexity">
          <h6>Time Complexity:</h6>
          <p>{algorithmInfo.time_complexity}</p>
        </div>
      )}
      {algorithmInfo.space_complexity && (
        <div className="algorithm-complexity">
          <h6>Space Complexity:</h6>
          <p>{algorithmInfo.space_complexity}</p>
        </div>
      )}

    </div>
  );
};

// Default algorithm information (fallback when API doesn't return data)
export const DEFAULT_ALGORITHMS = {
  "nearest_neighbor": {
    name: 'Nearest Neighbor Algorithm',
    description: 'Visit the nearest unvisited point each time'
  }
};

export default AlgorithmDetails; 