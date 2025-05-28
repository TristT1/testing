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
      <div className="algorithm-principle">
        <h6>Algorithm Principle:</h6>
        <p>{algorithmInfo.principle}</p>
      </div>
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
      {algorithmInfo.category && (
        <div className="algorithm-category">
          <h6>Algorithm Category:</h6>
          <p>{algorithmInfo.category}</p>
        </div>
      )}
    </div>
  );
};

// Default algorithm information (fallback when API doesn't return data)
export const DEFAULT_ALGORITHMS = {
  "nearest_neighbor": {
    name: 'Nearest Neighbor Algorithm',
    description: 'Visit the nearest unvisited point each time',
    principle: 'Starting from the initial point, at each step choose the nearest unvisited point as the next point to visit, until all points are visited. This is a greedy algorithm, simple to implement and fast to compute, but usually doesn\'t produce globally optimal solutions. Suitable for cases with fewer points.'
  }
};

export default AlgorithmDetails; 