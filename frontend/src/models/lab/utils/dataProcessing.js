// Data processing utilities for path comparison

// Generate comparison rows for user vs shortest path analysis
export const getComparisonRows = (userPath, shortestPath, getEdgeCost) => {
  const maxLen = Math.max(userPath.length, shortestPath.length);
  const rows = [];

  for (let i = 0; i < maxLen; i++) {
    const userNode = userPath[i] ?? "-";
    const systemNode = shortestPath[i] ?? "-";

    let userCostStep = "-";
    let systemCostStep = "-";

    if (i > 0 && i < userPath.length) {
      userCostStep = getEdgeCost(userPath[i - 1], userPath[i]);
    }

    if (i > 0 && i < shortestPath.length) {
      systemCostStep = getEdgeCost(shortestPath[i - 1], shortestPath[i]);
    }

    rows.push({
      step: i + 1,
      userNode,
      systemNode,
      userCostStep,
      systemCostStep
    });
  }

  return rows;
}; 