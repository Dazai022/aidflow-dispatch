import { Card } from '@/components/ui/card';

const LegendPanel = () => {
  return (
    <Card className="p-4 bg-card border-border">
      <h3 className="text-sm font-semibold text-foreground mb-3">Legend</h3>
      <div className="space-y-3">
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Facilities</p>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary rounded border-2 border-primary/80" />
            <span className="text-xs text-foreground">Supply Depot</span>
          </div>
        </div>
        
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Priority Levels</p>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-critical rounded-full" />
              <span className="text-xs text-foreground">Critical</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ background: 'hsl(32, 95%, 50%)' }} />
              <span className="text-xs text-foreground">High</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-warning rounded-full" />
              <span className="text-xs text-foreground">Medium</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-primary rounded-full" />
              <span className="text-xs text-foreground">Low</span>
            </div>
          </div>
        </div>
        
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Routes</p>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-0.5 bg-gradient-to-r from-critical to-critical/30" />
              <span className="text-xs text-foreground">Active Route</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-0.5 border-t border-dashed border-muted-foreground/30" />
              <span className="text-xs text-foreground">MST Backbone</span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default LegendPanel;
