import { Card } from '@/components/ui/card';
import { AlgorithmResult } from '@/types/logistics';
import { Package, TrendingUp, Clock, Activity } from 'lucide-react';

interface MetricsPanelProps {
  result: AlgorithmResult;
  totalDemand: number;
  totalNodes: number;
}

const MetricsPanel = ({ result, totalDemand, totalNodes }: MetricsPanelProps) => {
  const demandPercentage = ((result.servedDemand / totalDemand) * 100).toFixed(1);
  const onTimePercentage = ((result.onTimeDeliveries / totalNodes) * 100).toFixed(1);
  
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <Card className="p-4 bg-card border-border">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-muted-foreground text-sm font-medium">Served Demand</p>
            <p className="text-2xl font-bold text-foreground mt-1">
              {result.servedDemand}
              <span className="text-sm text-muted-foreground ml-1">units</span>
            </p>
            <p className="text-xs text-success mt-1">{demandPercentage}% of total</p>
          </div>
          <div className="p-2 bg-primary/10 rounded-lg">
            <Package className="w-5 h-5 text-primary" />
          </div>
        </div>
      </Card>
      
      <Card className="p-4 bg-card border-border">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-muted-foreground text-sm font-medium">Total Distance</p>
            <p className="text-2xl font-bold text-foreground mt-1">
              {result.totalDistance.toFixed(0)}
              <span className="text-sm text-muted-foreground ml-1">km</span>
            </p>
            <p className="text-xs text-primary mt-1">{result.routes.length} routes</p>
          </div>
          <div className="p-2 bg-accent/10 rounded-lg">
            <TrendingUp className="w-5 h-5 text-accent" />
          </div>
        </div>
      </Card>
      
      <Card className="p-4 bg-card border-border">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-muted-foreground text-sm font-medium">On-Time</p>
            <p className="text-2xl font-bold text-foreground mt-1">
              {result.onTimeDeliveries}
              <span className="text-sm text-muted-foreground ml-1">nodes</span>
            </p>
            <p className="text-xs text-success mt-1">{onTimePercentage}% success</p>
          </div>
          <div className="p-2 bg-success/10 rounded-lg">
            <Clock className="w-5 h-5 text-success" />
          </div>
        </div>
      </Card>
      
      <Card className="p-4 bg-card border-border">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-muted-foreground text-sm font-medium">Utilization</p>
            <p className="text-2xl font-bold text-foreground mt-1">
              {result.utilization.toFixed(1)}
              <span className="text-sm text-muted-foreground ml-1">%</span>
            </p>
            <p className="text-xs text-warning mt-1">Resource efficiency</p>
          </div>
          <div className="p-2 bg-warning/10 rounded-lg">
            <Activity className="w-5 h-5 text-warning" />
          </div>
        </div>
      </Card>
    </div>
  );
};

export default MetricsPanel;
