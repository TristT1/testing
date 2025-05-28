import React from 'react';

const AlgorithmDetails = ({ algorithmInfo, isLoadingAlgorithms }) => {
  return (
    <div className="algorithm-details">
      {isLoadingAlgorithms ? (
        <p>Loading algorithm information...</p>
      ) : (
        <>
          <h5>{algorithmInfo.name}</h5>
          <p className="algorithm-description">{algorithmInfo.description}</p>
          <div className="algorithm-principle">
            <h6>Algorithm Principle:</h6>
            <p>{algorithmInfo.principle}</p>
          </div>
          {algorithmInfo.auto_vehicles && (
            <div className="algorithm-feature">
              <h6>Vehicle Count:</h6>
              <p>This algorithm automatically determines the optimal number of vehicles needed based on maximum capacity and total demand.</p>
            </div>
          )}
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
        </>
      )}
    </div>
  );
};

export default AlgorithmDetails; 