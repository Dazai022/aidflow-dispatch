export type Priority = 'critical' | 'high' | 'medium' | 'low';

export interface Depot {
  id: string;
  x: number;
  y: number;
  resources: number;
  name: string;
}

export interface DemandNode {
  id: string;
  x: number;
  y: number;
  demand: number;
  priority: Priority;
  deadline: number;
  served: boolean;
  name: string;
}

export interface Route {
  from: string;
  to: string;
  distance: number;
  travelTime: number;
  uncertainty: number;
  allocated: number;
}

export interface AlgorithmResult {
  routes: Route[];
  servedDemand: number;
  totalDistance: number;
  onTimeDeliveries: number;
  utilization: number;
}

export type AlgorithmType = 'mst' | 'greedy' | 'flow' | 'dp' | 'hybrid';
