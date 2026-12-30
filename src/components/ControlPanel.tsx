import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { AlgorithmType } from '@/types/logistics';
import { Play, RotateCcw, Network, Zap, GitBranch, Route, Layers, type LucideIcon } from 'lucide-react';

interface ControlPanelProps {
  algorithm: AlgorithmType;
  setAlgorithm: (alg: AlgorithmType) => void;
  showMST: boolean;
  setShowMST: (show: boolean) => void;
  onRun: () => void;
  onReset: () => void;
}

const algorithms: Array<{ type: AlgorithmType; name: string; icon: LucideIcon; description: string }> = [
  { 
    type: 'mst', 
    name: 'MST Backbone', 
    icon: Network,
    description: 'Minimum spanning tree for network backbone'
  },
  { 
    type: 'greedy', 
    name: 'Greedy Priority', 
    icon: Zap,
    description: 'Priority-based greedy allocation'
  },
  { 
    type: 'flow', 
    name: 'Multi-Flow', 
    icon: GitBranch,
    description: 'Multi-commodity flow optimization'
  },
  { 
    type: 'dp', 
    name: 'DP Routing', 
    icon: Route,
    description: 'Dynamic programming local routes'
  },
  { 
    type: 'hybrid', 
    name: 'Hybrid', 
    icon: Layers,
    description: 'Combined approach for best results'
  },
];

const ControlPanel = ({ 
  algorithm, 
  setAlgorithm, 
  showMST, 
  setShowMST, 
  onRun, 
  onReset 
}: ControlPanelProps) => {
  return (
    <Card className="p-6 bg-card border-border">
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-4">Algorithm Selection</h3>
          <div className="grid grid-cols-1 gap-3">
            {algorithms.map((alg) => {
              const Icon = alg.icon;
              return (
                <button
                  key={alg.type}
                  onClick={() => setAlgorithm(alg.type)}
                  className={`p-4 rounded-lg border-2 transition-all text-left ${
                    algorithm === alg.type
                      ? 'bg-primary/20 border-primary shadow-lg'
                      : 'bg-secondary border-border hover:border-primary/50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${
                      algorithm === alg.type ? 'bg-primary/30' : 'bg-muted'
                    }`}>
                      <Icon className={`w-5 h-5 ${
                        algorithm === alg.type ? 'text-primary' : 'text-muted-foreground'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <p className={`font-semibold ${
                        algorithm === alg.type ? 'text-primary' : 'text-foreground'
                      }`}>
                        {alg.name}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">{alg.description}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
        
        <div className="flex items-center justify-between p-4 bg-secondary rounded-lg">
          <div className="space-y-0.5">
            <Label htmlFor="show-mst" className="text-sm font-medium text-foreground">
              Show MST Backbone
            </Label>
            <p className="text-xs text-muted-foreground">Display network structure</p>
          </div>
          <Switch
            id="show-mst"
            checked={showMST}
            onCheckedChange={setShowMST}
          />
        </div>
        
        <div className="flex gap-3">
          <Button 
            onClick={onRun}
            className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
            size="lg"
          >
            <Play className="w-4 h-4 mr-2" />
            Run Algorithm
          </Button>
          <Button 
            onClick={onReset}
            variant="outline"
            size="lg"
            className="border-border hover:bg-secondary"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default ControlPanel;
