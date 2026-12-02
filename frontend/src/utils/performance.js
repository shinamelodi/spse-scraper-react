// src/utils/performance.js
class PerformanceMonitor {
  constructor() {
    this.metrics = {
      pageLoad: [],
      apiCalls: [],
      renderTimes: []
    };
  }

  startMeasure(name) {
    if (window.performance && window.performance.mark) {
      window.performance.mark(`${name}-start`);
    }
    return {
      name,
      startTime: Date.now(),
      startMark: `${name}-start`
    };
  }

  endMeasure(measure) {
    if (window.performance && window.performance.mark) {
      window.performance.mark(`${measure.name}-end`);
      window.performance.measure(
        measure.name,
        `${measure.name}-start`,
        `${measure.name}-end`
      );
    }
    
    const duration = Date.now() - measure.startTime;
    
    // Store metric
    this.metrics[measure.name] = this.metrics[measure.name] || [];
    this.metrics[measure.name].push(duration);
    
    // Keep only last 100 measurements
    if (this.metrics[measure.name].length > 100) {
      this.metrics[measure.name].shift();
    }
    
    return duration;
  }

  getMetrics() {
    const summary = {};
    
    Object.keys(this.metrics).forEach(key => {
      const values = this.metrics[key];
      if (values.length > 0) {
        const avg = values.reduce((a, b) => a + b, 0) / values.length;
        summary[key] = {
          average: Math.round(avg),
          min: Math.min(...values),
          max: Math.max(...values),
          count: values.length
        };
      }
    });
    
    return summary;
  }

  logMetrics() {
    const metrics = this.getMetrics();
    console.group('📊 Performance Metrics');
    Object.keys(metrics).forEach(key => {
      console.log(`${key}: ${metrics[key].average}ms (${metrics[key].count} samples)`);
    });
    console.groupEnd();
  }
}

export const performanceMonitor = new PerformanceMonitor();