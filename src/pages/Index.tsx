import { useState, useEffect } from 'react';
import { Depot, DemandNode, Route, AlgorithmType, AlgorithmResult } from '@/types/logistics';
import LogisticsMap from '@/components/LogisticsMap';
import MetricsPanel from '@/components/MetricsPanel';
import ControlPanel from '@/components/ControlPanel';
import LegendPanel from '@/components/LegendPanel';
import {
  calculateMST,
  greedyAllocation,
  multiCommodityFlow,
  dpLocalRouting,
  hybridApproach,
} from '@/utils/algorithms';
import { AlertCircle } from 'lucide-react';

const generateInitialData = () => {
  const depots: Depot[] = [
    { id: 'D1', x: 150, y: 200, resources: 150, name: 'Depot Alpha' },
    { id: 'D2', x: 850, y: 180, resources: 180, name: 'Depot Beta' },
    { id: 'D3', x: 500, y: 450, resources: 120, name: 'Depot Gamma' },
  ];
  
  const nodes: DemandNode[] = [
    { id: 'N1', x: 250, y: 100, demand: 30, priority: 'critical', deadline: 20, served: false, name: 'Site 1' },
    { id: 'N2', x: 400, y: 150, demand: 25, priority: 'high', deadline: 35, served: false, name: 'Site 2' },
    { id: 'N3', x: 600, y: 120, demand: 40, priority: 'critical', deadline: 18, served: false, name: 'Site 3' },
    { id: 'N4', x: 750, y: 250, demand: 20, priority: 'medium', deadline: 50, served: false, name: 'Site 4' },
    { id: 'N5', x: 300, y: 350, demand: 35, priority: 'high', deadline: 30, served: false, name: 'Site 5' },
    { id: 'N6', x: 550, y: 320, demand: 15, priority: 'low', deadline: 60, served: false, name: 'Site 6' },
    { id: 'N7', x: 700, y: 400, demand: 45, priority: 'critical', deadline: 22, served: false, name: 'Site 7' },
    { id: 'N8', x: 200, y: 480, demand: 28, priority: 'medium', deadline: 45, served: false, name: 'Site 8' },
    { id: 'N9', x: 450, y: 500, demand: 22, priority: 'high', deadline: 38, served: false, name: 'Site 9' },
    { id: 'N10', x: 800, y: 500, demand: 18, priority: 'low', deadline: 55, served: false, name: 'Site 10' },
  ];
  
  return { depots, nodes };
};

const Index = () => {
  const [depots, setDepots] = useState<Depot[]>([]);
  const [nodes, setNodes] = useState<DemandNode[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [mstRoutes, setMstRoutes] = useState<Route[]>([]);
  const [algorithm, setAlgorithm] = useState<AlgorithmType>('hybrid');
  const [showMST, setShowMST] = useState(false);
  const [result, setResult] = useState<AlgorithmResult>({
    routes: [],
    servedDemand: 0,
    totalDistance: 0,
    onTimeDeliveries: 0,
    utilization: 0,
  });
  
  useEffect(() => {
    const { depots: initialDepots, nodes: initialNodes } = generateInitialData();
    setDepots(initialDepots);
    setNodes(initialNodes);
    
    // Calculate initial MST
    const mst = calculateMST(initialDepots, initialNodes);
    setMstRoutes(mst);
  }, []);
  
  const runAlgorithm = () => {
    let algorithmResult: AlgorithmResult;
    
    switch (algorithm) {
      case 'mst': {
        const mst = calculateMST(depots, nodes);
        algorithmResult = {
          routes: mst,
          servedDemand: 0,
          totalDistance: mst.reduce((sum, r) => sum + r.distance, 0),
          onTimeDeliveries: 0,
          utilization: 0,
        };
        break;
      }
      case 'greedy':
        algorithmResult = greedyAllocation(depots, nodes);
        break;
      case 'flow':
        algorithmResult = multiCommodityFlow(depots, nodes);
        break;
      case 'dp':
        algorithmResult = dpLocalRouting(depots, nodes);
        break;
      case 'hybrid':
        algorithmResult = hybridApproach(depots, nodes);
        break;
      default:
        algorithmResult = hybridApproach(depots, nodes);
    }
    
    setRoutes(algorithmResult.routes);
    setResult(algorithmResult);
    
    // Update served nodes
    const servedNodeIds = new Set(algorithmResult.routes.map(r => r.to));
    setNodes(prevNodes =>
      prevNodes.map(node => ({
        ...node,
        served: servedNodeIds.has(node.id),
      }))
    );
  };
  
  const resetSimulation = () => {
    const { depots: initialDepots, nodes: initialNodes } = generateInitialData();
    setDepots(initialDepots);
    setNodes(initialNodes);
    setRoutes([]);
    setResult({
      routes: [],
      servedDemand: 0,
      totalDistance: 0,
      onTimeDeliveries: 0,
      utilization: 0,
    });
    
    const mst = calculateMST(initialDepots, initialNodes);
    setMstRoutes(mst);
  };
  
  const totalDemand = nodes.reduce((sum, n) => sum + n.demand, 0);
  
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-[1600px] mx-auto space-y-6">
        {/* Header */}
        <header className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-destructive/10 rounded-lg">
              <AlertCircle className="w-8 h-8 text-destructive" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">
                Disaster Response Logistics
              </h1>
              <p className="text-muted-foreground">
                Multi-Depot Routing & Resource Allocation System
              </p>
            </div>
          </div>
        </header>
        
        {/* Metrics */}
        <MetricsPanel 
          result={result} 
          totalDemand={totalDemand}
          totalNodes={nodes.length}
        />
        
        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Map */}
          <div className="lg:col-span-3 space-y-4">
            <div className="bg-card border border-border rounded-lg p-4">
              <LogisticsMap
                depots={depots}
                nodes={nodes}
                routes={routes}
                showMST={showMST}
                mstRoutes={mstRoutes}
              />
            </div>
          </div>
          
          {/* Controls */}
          <div className="space-y-4">
            <ControlPanel
              algorithm={algorithm}
              setAlgorithm={setAlgorithm}
              showMST={showMST}
              setShowMST={setShowMST}
              onRun={runAlgorithm}
              onReset={resetSimulation}
            />
            
            <LegendPanel />
          </div>
        </div>
        
        {/* Algorithm Description */}
        <div className="bg-card border border-border rounded-lg p-6">
          <h3 className="text-lg font-semibold text-foreground mb-3">
            Algorithm Strategy
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div className="p-4 bg-secondary rounded-lg">
              <h4 className="font-semibold text-primary mb-2">MST Backbone</h4>
              <p className="text-muted-foreground">
                Constructs minimum spanning tree for efficient network structure and connectivity analysis.
              </p>
            </div>
            <div className="p-4 bg-secondary rounded-lg">
              <h4 className="font-semibold text-accent mb-2">Priority Optimization</h4>
              <p className="text-muted-foreground">
                Prioritizes critical and high-priority nodes with deadline-aware greedy allocation.
              </p>
            </div>
            <div className="p-4 bg-secondary rounded-lg">
              <h4 className="font-semibold text-success mb-2">Flow Balancing</h4>
              <p className="text-muted-foreground">
                Multi-commodity flow heuristics balance resource distribution across network.
              </p>
            </div>
            <div className="p-4 bg-secondary rounded-lg">
              <h4 className="font-semibold text-warning mb-2">Local DP Routing</h4>
              <p className="text-muted-foreground">
                Dynamic programming optimizes routes within local depot regions.
              </p>
            </div>
            <div className="p-4 bg-secondary rounded-lg">
              <h4 className="font-semibold text-critical mb-2">Uncertainty Handling</h4>
              <p className="text-muted-foreground">
                Accounts for variable travel times with robust policies under uncertainty.
              </p>
            </div>
            <div className="p-4 bg-secondary rounded-lg">
              <h4 className="font-semibold text-primary mb-2">Hybrid Approach</h4>
              <p className="text-muted-foreground">
                Combines multiple strategies for maximum efficiency and coverage.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
