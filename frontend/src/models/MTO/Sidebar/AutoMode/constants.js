// Default algorithm list - fallback when API request fails
export const DEFAULT_ALGORITHMS = {
  'capacitated_savings': {
    name: 'Capacitated CW Savings Algorithm',
    description: 'Multi-vehicle routing with capacity limits',
    capacity_support: true,
    auto_vehicles: true
  },
  'capacitated_cluster': {
    name: 'Capacitated Cluster Algorithm', 
    description: 'Cluster first, then route each group',
    capacity_support: true,
    auto_vehicles: true
  }
}; 