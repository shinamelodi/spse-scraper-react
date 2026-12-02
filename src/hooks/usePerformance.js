// src/hooks/usePerformance.js
import { useEffect, useRef } from 'react';

export const usePerformance = (componentName) => {
  const mountTime = useRef(performance.now());
  const renderCount = useRef(0);

  useEffect(() => {
    const mountDuration = performance.now() - mountTime.current;
    
    console.log(`${componentName}: Mounted in ${mountDuration.toFixed(2)}ms`);
    
    return () => {
      console.log(`${componentName}: Unmounted after ${renderCount.current} renders`);
    };
  }, [componentName]);

  useEffect(() => {
    renderCount.current += 1;
    
    if (renderCount.current > 5) {
      console.warn(`${componentName}: High re-render count (${renderCount.current})`);
    }
  });
};