import React, { useState, useEffect, useRef } from 'react';
import { Badge, Card, Button } from 'react-bootstrap';

/**
 * Component untuk memonitor performance aplikasi
 */
const PerformanceProfiler = ({ enabled = false }) => {
  const [metrics, setMetrics] = useState({
    fps: 0,
    memory: 0,
    renderCount: 0,
    apiCalls: 0,
    cacheHits: 0
  });
  
  const renderCountRef = useRef(0);
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(performance.now());

  useEffect(() => {
    if (!enabled) return;

    renderCountRef.current++;
    
    // Update FPS
    const updateFPS = () => {
      frameCountRef.current++;
      const now = performance.now();
      const elapsed = now - lastTimeRef.current;
      
      if (elapsed >= 1000) { // Update setiap 1 detik
        setMetrics(prev => ({
          ...prev,
          fps: Math.round((frameCountRef.current * 1000) / elapsed),
          renderCount: renderCountRef.current
        }));
        
        frameCountRef.current = 0;
        lastTimeRef.current = now;
      }
      
      requestAnimationFrame(updateFPS);
    };

    // Update memory usage jika browser support
    const updateMemory = () => {
      if ('memory' in performance) {
        setMetrics(prev => ({
          ...prev,
          memory: Math.round(performance.memory.usedJSHeapSize / 1024 / 1024) // MB
        }));
      }
    };

    const fpsInterval = requestAnimationFrame(updateFPS);
    const memoryInterval = setInterval(updateMemory, 5000);

    return () => {
      cancelAnimationFrame(fpsInterval);
      clearInterval(memoryInterval);
    };
  }, [enabled]);

  if (!enabled) return null;

  const getPerformanceColor = (value, type) => {
    if (type === 'fps') {
      if (value >= 50) return 'success';
      if (value >= 30) return 'warning';
      return 'danger';
    }
    if (type === 'memory') {
      if (value < 100) return 'success';
      if (value < 300) return 'warning';
      return 'danger';
    }
    return 'secondary';
  };

  return (
    <Card className="performance-profiler shadow-sm" style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      width: '300px',
      zIndex: 9999,
      backgroundColor: 'rgba(255, 255, 255, 0.95)'
    }}>
      <Card.Header className="d-flex justify-content-between align-items-center">
        <strong>Performance Monitor</strong>
        <Badge bg="info">Dev Mode</Badge>
      </Card.Header>
      <Card.Body>
        <div className="mb-2">
          <small className="text-muted">FPS</small>
          <div className="d-flex justify-content-between">
            <Badge bg={getPerformanceColor(metrics.fps, 'fps')}>
              {metrics.fps} FPS
            </Badge>
            <small>{metrics.fps >= 50 ? '✅ Optimal' : '⚠️ Needs attention'}</small>
          </div>
        </div>
        
        <div className="mb-2">
          <small className="text-muted">Memory Usage</small>
          <div className="d-flex justify-content-between">
            <Badge bg={getPerformanceColor(metrics.memory, 'memory')}>
              {metrics.memory} MB
            </Badge>
            <small>{metrics.memory < 100 ? '✅ Good' : '⚠️ High'}</small>
          </div>
        </div>
        
        <div className="mb-2">
          <small className="text-muted">Render Count</small>
          <div className="d-flex justify-content-between">
            <Badge bg="secondary">{metrics.renderCount}</Badge>
            <small>Re-renders</small>
          </div>
        </div>
        
        <hr />
        
        <div className="small text-muted">
          <div>• Keep FPS above 50 for smooth UI</div>
          <div>• Memory should stay under 300MB</div>
          <div>• Minimize unnecessary re-renders</div>
        </div>
      </Card.Body>
      <Card.Footer className="text-center">
        <Button 
          variant="outline-danger" 
          size="sm"
          onClick={() => window.location.reload()}
        >
          Force Refresh
        </Button>
      </Card.Footer>
    </Card>
  );
};

export default PerformanceProfiler;