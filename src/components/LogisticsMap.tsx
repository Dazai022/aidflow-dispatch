import { useEffect, useRef, useState } from 'react';
import { Depot, DemandNode, Route } from '@/types/logistics';

interface LogisticsMapProps {
  depots: Depot[];
  nodes: DemandNode[];
  routes: Route[];
  showMST?: boolean;
  mstRoutes?: Route[];
}

const LogisticsMap = ({ depots, nodes, routes, showMST, mstRoutes }: LogisticsMapProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw MST if enabled
    if (showMST && mstRoutes) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      ctx.setLineDash([5, 5]);
      
      mstRoutes.forEach(route => {
        const from = [...depots, ...nodes].find(p => p.id === route.from);
        const to = [...depots, ...nodes].find(p => p.id === route.to);
        
        if (from && to) {
          ctx.beginPath();
          ctx.moveTo(from.x, from.y);
          ctx.lineTo(to.x, to.y);
          ctx.stroke();
        }
      });
      
      ctx.setLineDash([]);
    }
    
    // Draw routes
    routes.forEach((route, index) => {
      const from = depots.find(d => d.id === route.from);
      const to = nodes.find(n => n.id === route.to);
      
      if (!from || !to) return;
      
      // Gradient based on allocation
      const gradient = ctx.createLinearGradient(from.x, from.y, to.x, to.y);
      
      if (to.priority === 'critical') {
        gradient.addColorStop(0, 'rgba(239, 68, 68, 0.8)');
        gradient.addColorStop(1, 'rgba(239, 68, 68, 0.3)');
      } else if (to.priority === 'high') {
        gradient.addColorStop(0, 'rgba(251, 146, 60, 0.8)');
        gradient.addColorStop(1, 'rgba(251, 146, 60, 0.3)');
      } else if (to.priority === 'medium') {
        gradient.addColorStop(0, 'rgba(250, 204, 21, 0.8)');
        gradient.addColorStop(1, 'rgba(250, 204, 21, 0.3)');
      } else {
        gradient.addColorStop(0, 'rgba(59, 130, 246, 0.8)');
        gradient.addColorStop(1, 'rgba(59, 130, 246, 0.3)');
      }
      
      ctx.strokeStyle = gradient;
      ctx.lineWidth = Math.max(2, route.allocated / 10);
      
      // Animate routes
      const offset = (Date.now() / 50) % 20;
      ctx.setLineDash([10, 10]);
      ctx.lineDashOffset = -offset;
      
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
      
      // Arrow head
      const angle = Math.atan2(to.y - from.y, to.x - from.x);
      const headLength = 10;
      
      ctx.setLineDash([]);
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(to.x, to.y);
      ctx.lineTo(
        to.x - headLength * Math.cos(angle - Math.PI / 6),
        to.y - headLength * Math.sin(angle - Math.PI / 6)
      );
      ctx.lineTo(
        to.x - headLength * Math.cos(angle + Math.PI / 6),
        to.y - headLength * Math.sin(angle + Math.PI / 6)
      );
      ctx.closePath();
      ctx.fill();
    });
    
    ctx.setLineDash([]);
    
    // Draw depots
    depots.forEach(depot => {
      ctx.fillStyle = 'hsl(217, 91%, 60%)';
      ctx.strokeStyle = 'hsl(217, 91%, 80%)';
      ctx.lineWidth = 2;
      
      // Square for depots
      ctx.fillRect(depot.x - 12, depot.y - 12, 24, 24);
      ctx.strokeRect(depot.x - 12, depot.y - 12, 24, 24);
      
      // Inner detail
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.fillRect(depot.x - 6, depot.y - 6, 12, 12);
      
      // Glow effect
      if (hoveredItem === depot.id) {
        ctx.shadowBlur = 20;
        ctx.shadowColor = 'hsl(217, 91%, 60%)';
        ctx.strokeRect(depot.x - 12, depot.y - 12, 24, 24);
        ctx.shadowBlur = 0;
      }
      
      // Label
      ctx.fillStyle = 'hsl(210, 40%, 98%)';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(depot.name, depot.x, depot.y + 30);
      ctx.fillText(`${depot.resources}u`, depot.x, depot.y + 42);
    });
    
    // Draw demand nodes
    nodes.forEach(node => {
      let color = 'hsl(142, 71%, 45%)';
      
      if (node.priority === 'critical') {
        color = 'hsl(0, 84%, 60%)';
      } else if (node.priority === 'high') {
        color = 'hsl(32, 95%, 50%)';
      } else if (node.priority === 'medium') {
        color = 'hsl(38, 92%, 50%)';
      } else {
        color = 'hsl(217, 91%, 60%)';
      }
      
      // Pulse animation for critical
      if (node.priority === 'critical') {
        const pulseSize = 20 + Math.sin(Date.now() / 200) * 4;
        ctx.fillStyle = color.replace('60%', '30%');
        ctx.beginPath();
        ctx.arc(node.x, node.y, pulseSize, 0, Math.PI * 2);
        ctx.fill();
      }
      
      // Circle for nodes
      ctx.fillStyle = color;
      ctx.strokeStyle = color.replace('60%', '80%');
      ctx.lineWidth = 2;
      
      ctx.beginPath();
      ctx.arc(node.x, node.y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      
      // Inner indicator
      ctx.fillStyle = node.served ? 'rgba(255, 255, 255, 0.8)' : 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.arc(node.x, node.y, 4, 0, Math.PI * 2);
      ctx.fill();
      
      // Glow effect
      if (hoveredItem === node.id) {
        ctx.shadowBlur = 20;
        ctx.shadowColor = color;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
      
      // Label
      ctx.fillStyle = 'hsl(210, 40%, 98%)';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(node.name, node.x, node.y - 18);
      ctx.font = '9px sans-serif';
      ctx.fillText(`${node.demand}u`, node.x, node.y + 25);
    });
  }, [depots, nodes, routes, hoveredItem, showMST, mstRoutes]);
  
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Check depots
    for (const depot of depots) {
      if (Math.abs(x - depot.x) < 15 && Math.abs(y - depot.y) < 15) {
        setHoveredItem(depot.id);
        return;
      }
    }
    
    // Check nodes
    for (const node of nodes) {
      const distance = Math.sqrt((x - node.x) ** 2 + (y - node.y) ** 2);
      if (distance < 15) {
        setHoveredItem(node.id);
        return;
      }
    }
    
    setHoveredItem(null);
  };
  
  return (
    <canvas
      ref={canvasRef}
      width={1000}
      height={600}
      className="w-full h-full bg-card/50 rounded-lg border border-border"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHoveredItem(null)}
    />
  );
};

export default LogisticsMap;
