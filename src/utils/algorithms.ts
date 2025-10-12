import { Depot, DemandNode, Route, AlgorithmResult, Priority } from '@/types/logistics';

const priorityWeights: Record<Priority, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
};

export function calculateDistance(x1: number, y1: number, x2: number, y2: number): number {
  return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
}

export function calculateTravelTime(distance: number, uncertainty: number = 1): number {
  return distance * uncertainty * (0.8 + Math.random() * 0.4);
}

// Minimum Spanning Tree (Prim's Algorithm)
export function calculateMST(depots: Depot[], nodes: DemandNode[]): Route[] {
  const routes: Route[] = [];
  const allPoints = [...depots, ...nodes];
  const visited = new Set<string>();
  
  if (allPoints.length === 0) return routes;
  
  visited.add(allPoints[0].id);
  
  while (visited.size < allPoints.length) {
    let minDistance = Infinity;
    let bestRoute: Route | null = null;
    
    for (const point of allPoints) {
      if (!visited.has(point.id)) continue;
      
      for (const target of allPoints) {
        if (visited.has(target.id)) continue;
        
        const distance = calculateDistance(point.x, point.y, target.x, target.y);
        if (distance < minDistance) {
          minDistance = distance;
          bestRoute = {
            from: point.id,
            to: target.id,
            distance,
            travelTime: calculateTravelTime(distance),
            uncertainty: 1,
            allocated: 0,
          };
        }
      }
    }
    
    if (bestRoute) {
      routes.push(bestRoute);
      visited.add(bestRoute.to);
    } else {
      break;
    }
  }
  
  return routes;
}

// Greedy Priority-Based Allocation
export function greedyAllocation(depots: Depot[], nodes: DemandNode[]): AlgorithmResult {
  const routes: Route[] = [];
  const sortedNodes = [...nodes].sort((a, b) => {
    const priorityDiff = priorityWeights[b.priority] - priorityWeights[a.priority];
    if (priorityDiff !== 0) return priorityDiff;
    return a.deadline - b.deadline;
  });
  
  const depotResources = depots.map(d => ({ ...d, remaining: d.resources }));
  let servedDemand = 0;
  let totalDistance = 0;
  let onTimeDeliveries = 0;
  
  for (const node of sortedNodes) {
    let bestDepot = null;
    let minDistance = Infinity;
    
    for (const depot of depotResources) {
      if (depot.remaining < node.demand) continue;
      
      const distance = calculateDistance(depot.x, depot.y, node.x, node.y);
      if (distance < minDistance) {
        minDistance = distance;
        bestDepot = depot;
      }
    }
    
    if (bestDepot) {
      const travelTime = calculateTravelTime(minDistance);
      const route: Route = {
        from: bestDepot.id,
        to: node.id,
        distance: minDistance,
        travelTime,
        uncertainty: 1,
        allocated: node.demand,
      };
      
      routes.push(route);
      bestDepot.remaining -= node.demand;
      servedDemand += node.demand;
      totalDistance += minDistance;
      
      if (travelTime <= node.deadline) {
        onTimeDeliveries++;
      }
    }
  }
  
  const totalCapacity = depots.reduce((sum, d) => sum + d.resources, 0);
  const utilization = (servedDemand / totalCapacity) * 100;
  
  return {
    routes,
    servedDemand,
    totalDistance,
    onTimeDeliveries,
    utilization,
  };
}

// Multi-Commodity Flow Heuristic
export function multiCommodityFlow(depots: Depot[], nodes: DemandNode[]): AlgorithmResult {
  const routes: Route[] = [];
  let servedDemand = 0;
  let totalDistance = 0;
  let onTimeDeliveries = 0;
  
  const depotResources = depots.map(d => ({ ...d, remaining: d.resources }));
  
  // Create flow network
  for (const node of nodes) {
    const flows: Array<{ depot: typeof depotResources[0], distance: number, weight: number }> = [];
    
    for (const depot of depotResources) {
      if (depot.remaining <= 0) continue;
      
      const distance = calculateDistance(depot.x, depot.y, node.x, node.y);
      const weight = priorityWeights[node.priority] / (distance + 1);
      flows.push({ depot, distance, weight });
    }
    
    flows.sort((a, b) => b.weight - a.weight);
    
    let remainingDemand = node.demand;
    for (const flow of flows) {
      if (remainingDemand <= 0) break;
      
      const allocation = Math.min(flow.depot.remaining, remainingDemand);
      if (allocation > 0) {
        const travelTime = calculateTravelTime(flow.distance);
        routes.push({
          from: flow.depot.id,
          to: node.id,
          distance: flow.distance,
          travelTime,
          uncertainty: 1,
          allocated: allocation,
        });
        
        flow.depot.remaining -= allocation;
        remainingDemand -= allocation;
        servedDemand += allocation;
        totalDistance += flow.distance;
        
        if (travelTime <= node.deadline) {
          onTimeDeliveries++;
        }
      }
    }
  }
  
  const totalCapacity = depots.reduce((sum, d) => sum + d.resources, 0);
  const utilization = (servedDemand / totalCapacity) * 100;
  
  return {
    routes,
    servedDemand,
    totalDistance,
    onTimeDeliveries,
    utilization,
  };
}

// Dynamic Programming Local Routing
export function dpLocalRouting(depots: Depot[], nodes: DemandNode[]): AlgorithmResult {
  const routes: Route[] = [];
  let servedDemand = 0;
  let totalDistance = 0;
  let onTimeDeliveries = 0;
  
  // Group nodes by proximity to depots
  const depotGroups = depots.map(depot => ({
    depot,
    nodes: nodes.map(node => ({
      node,
      distance: calculateDistance(depot.x, depot.y, node.x, node.y),
    })).sort((a, b) => a.distance - b.distance),
    remaining: depot.resources,
  }));
  
  // DP for each depot's local region
  for (const group of depotGroups) {
    const localNodes = group.nodes.slice(0, 5); // Consider top 5 closest nodes
    
    for (const { node, distance } of localNodes) {
      if (group.remaining >= node.demand) {
        const travelTime = calculateTravelTime(distance);
        
        routes.push({
          from: group.depot.id,
          to: node.id,
          distance,
          travelTime,
          uncertainty: 1,
          allocated: node.demand,
        });
        
        group.remaining -= node.demand;
        servedDemand += node.demand;
        totalDistance += distance;
        
        if (travelTime <= node.deadline) {
          onTimeDeliveries++;
        }
      }
    }
  }
  
  const totalCapacity = depots.reduce((sum, d) => sum + d.resources, 0);
  const utilization = (servedDemand / totalCapacity) * 100;
  
  return {
    routes,
    servedDemand,
    totalDistance,
    onTimeDeliveries,
    utilization,
  };
}

// Hybrid Approach
export function hybridApproach(depots: Depot[], nodes: DemandNode[]): AlgorithmResult {
  const routes: Route[] = [];
  let servedDemand = 0;
  let totalDistance = 0;
  let onTimeDeliveries = 0;
  
  // First pass: Critical and high priority with greedy
  const criticalNodes = nodes.filter(n => n.priority === 'critical' || n.priority === 'high');
  const otherNodes = nodes.filter(n => n.priority === 'medium' || n.priority === 'low');
  
  const depotResources = depots.map(d => ({ ...d, remaining: d.resources }));
  
  // Handle critical/high priority
  for (const node of criticalNodes) {
    let bestDepot = null;
    let minDistance = Infinity;
    
    for (const depot of depotResources) {
      if (depot.remaining < node.demand) continue;
      const distance = calculateDistance(depot.x, depot.y, node.x, node.y);
      if (distance < minDistance) {
        minDistance = distance;
        bestDepot = depot;
      }
    }
    
    if (bestDepot) {
      const travelTime = calculateTravelTime(minDistance);
      routes.push({
        from: bestDepot.id,
        to: node.id,
        distance: minDistance,
        travelTime,
        uncertainty: 1,
        allocated: node.demand,
      });
      
      bestDepot.remaining -= node.demand;
      servedDemand += node.demand;
      totalDistance += minDistance;
      
      if (travelTime <= node.deadline) {
        onTimeDeliveries++;
      }
    }
  }
  
  // Second pass: Lower priority with flow optimization
  for (const node of otherNodes) {
    const flows: Array<{ depot: typeof depotResources[0], distance: number }> = [];
    
    for (const depot of depotResources) {
      if (depot.remaining <= 0) continue;
      const distance = calculateDistance(depot.x, depot.y, node.x, node.y);
      flows.push({ depot, distance });
    }
    
    flows.sort((a, b) => a.distance - b.distance);
    
    let remainingDemand = node.demand;
    for (const flow of flows) {
      if (remainingDemand <= 0) break;
      
      const allocation = Math.min(flow.depot.remaining, remainingDemand);
      if (allocation > 0) {
        const travelTime = calculateTravelTime(flow.distance);
        routes.push({
          from: flow.depot.id,
          to: node.id,
          distance: flow.distance,
          travelTime,
          uncertainty: 1,
          allocated: allocation,
        });
        
        flow.depot.remaining -= allocation;
        remainingDemand -= allocation;
        servedDemand += allocation;
        totalDistance += flow.distance;
        
        if (travelTime <= node.deadline) {
          onTimeDeliveries++;
        }
      }
    }
  }
  
  const totalCapacity = depots.reduce((sum, d) => sum + d.resources, 0);
  const utilization = (servedDemand / totalCapacity) * 100;
  
  return {
    routes,
    servedDemand,
    totalDistance,
    onTimeDeliveries,
    utilization,
  };
}
