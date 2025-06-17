// Default algorithm list - fallback when API request fails
export const DEFAULT_ALGORITHMS = {
  'capacitated_savings': {
    name: 'Capacitated CW Savings Algorithm',
    description: 'Optimize multi-vehicle routes with capacity constraints',
    principle: 'Extension of Clarke-Wright Savings algorithm that includes vehicle capacity constraints. Each vehicle has a maximum number of points it can visit. The algorithm starts with individual routes and merges them iteratively based on calculated savings while respecting capacity constraints.',
    capacity_support: true,
    auto_vehicles: true,
    time_complexity: 'O(n²)',
    space_complexity: 'O(n²)',
    category: 'Construction with Improvement'
  },
  'capacitated_cluster': {
    name: 'Capacitated Cluster First Route Second Algorithm',
    description: 'Cluster locations with capacity constraints, then optimize routes',
    principle: 'Extension of Cluster First Route Second algorithm with capacity constraints. First calculates the minimum number of vehicles needed based on capacity. Then assigns customers to clusters while ensuring no cluster exceeds vehicle capacity. Finally, it solves a TSP for each cluster to find the optimal route.',
    capacity_support: true,
    auto_vehicles: true,
    time_complexity: 'O(n²)',
    space_complexity: 'O(n)',
    category: 'Clustering'
  }
}; 