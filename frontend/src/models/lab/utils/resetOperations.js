// Reset operations utilities for lab

// Reset manual path (complete or undo last)
export const handleResetManual = (action, userPath, setUserPath, setUserCost, getEdgeCost) => {
  if (action === 'undo_last' && userPath.length > 0) {
    // Remove only the last node from the path
    const newPath = userPath.slice(0, -1);
    setUserPath(newPath);
    
    // Recalculate the cost for the new path
    let newCost = 0;
    for (let i = 0; i < newPath.length - 1; i++) {
      newCost += getEdgeCost(newPath[i], newPath[i + 1]);
    }
    setUserCost(newCost);
  } else {
    // Reset the entire path
    setUserPath([]);
    setUserCost(0);
  }
};


export const handleResetAuto = ({
  setShortestPath,
  setShortestCost,
  setStartNode,
  setEndNode,
  setSteps
}) => {
  setShortestPath([]);
  setShortestCost(0);
  setStartNode(null);
  setEndNode(null);
  setSteps([]);
};


export const handleResetAll = (resetManual, resetAuto) => {
  resetManual();
  resetAuto();
}; 