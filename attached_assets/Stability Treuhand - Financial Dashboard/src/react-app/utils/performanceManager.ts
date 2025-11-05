// Performance monitoring and optimization utilities

class PerformanceManager {
  private measurementLoops: Map<string, number> = new Map();
  private readonly MAX_LOOPS = 5;
  private readonly LOOP_RESET_INTERVAL = 10000; // 10 seconds
  private animationFrameId: number | null = null;
  private observers: Map<string, PerformanceObserver> = new Map();

  constructor() {
    this.initializePerformanceMonitoring();
    this.setupLoopPrevention();
  }

  private initializePerformanceMonitoring() {
    if (typeof window === 'undefined' || !window.performance) return;

    // Monitor long tasks
    this.setupLongTaskObserver();
    
    // Monitor layout thrashing
    this.setupLayoutObserver();
    
    // Monitor memory usage
    this.setupMemoryMonitoring();
  }

  private setupLongTaskObserver() {
    if (!('PerformanceObserver' in window)) return;

    try {
      const observer = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
          if (entry.duration > 50) {
            console.warn(`🐌 Long Task detected: ${entry.duration.toFixed(2)}ms`);
            
            // If task is extremely long, it might be an infinite loop
            if (entry.duration > 1000) {
              console.error('🚨 Extremely long task detected - possible infinite loop');
              this.handleInfiniteLoop();
            }
          }
        });
      });
      
      observer.observe({ entryTypes: ['longtask'] });
      this.observers.set('longtask', observer);
    } catch {
      console.log('Long task observer not supported');
    }
  }

  private setupLayoutObserver() {
    if (!('PerformanceObserver' in window)) return;

    try {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        
        // Detect excessive layout calculations
        const layoutEntries = entries.filter(entry => 
          entry.entryType === 'measure' && entry.name.includes('layout')
        );
        
        if (layoutEntries.length > 100) {
          console.warn('🔄 Excessive layout calculations detected');
          this.optimizeLayout();
        }
      });
      
      observer.observe({ entryTypes: ['measure'] });
      this.observers.set('measure', observer);
    } catch {
      console.log('Layout observer not supported');
    }
  }

  private setupMemoryMonitoring() {
    if (!('memory' in performance)) return;

    const checkMemory = () => {
      const perf = performance as unknown as { memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number } };
      const usedMB = (perf.memory?.usedJSHeapSize || 0) / 1048576;
      const limitMB = (perf.memory?.jsHeapSizeLimit || 1) / 1048576;
      const usagePercent = (usedMB / limitMB) * 100;

      if (usagePercent > 90) {
        console.error('🚨 Critical memory usage detected');
        this.handleMemoryPressure();
      } else if (usagePercent > 75) {
        console.warn('⚠️ High memory usage detected');
      }
    };

    setInterval(checkMemory, 30000); // Check every 30 seconds
  }

  private setupLoopPrevention() {
    // Reset loop counters periodically
    setInterval(() => {
      this.measurementLoops.clear();
    }, this.LOOP_RESET_INTERVAL);

    // Override requestAnimationFrame to detect infinite loops
    const originalRAF = window.requestAnimationFrame;
    let rafCallCount = 0;
    let lastRafReset = Date.now();

    window.requestAnimationFrame = (callback) => {
      rafCallCount++;
      
      // Reset counter every second
      if (Date.now() - lastRafReset > 1000) {
        rafCallCount = 0;
        lastRafReset = Date.now();
      }

      // If too many RAF calls in a short time, throttle
      if (rafCallCount > 120) { // More than 120 FPS is suspicious
        console.warn('🔄 Excessive requestAnimationFrame calls detected - throttling');
        setTimeout(() => {
          originalRAF(callback);
        }, 16); // Throttle to ~60 FPS
        return rafCallCount;
      }

      return originalRAF(callback);
    };
  }

  // Track specific measurement loops
  trackMeasurement(name: string): boolean {
    const current = this.measurementLoops.get(name) || 0;
    this.measurementLoops.set(name, current + 1);

    if (current >= this.MAX_LOOPS) {
      console.error(`🔄 Measurement loop "${name}" exceeded maximum iterations (${this.MAX_LOOPS})`);
      return false; // Prevent further execution
    }

    return true;
  }

  // Safe measurement wrapper
  safeMeasure<T>(name: string, fn: () => T): T | null {
    if (!this.trackMeasurement(name)) {
      console.warn(`Skipping measurement "${name}" due to loop limit`);
      return null;
    }

    try {
      const start = performance.now();
      const result = fn();
      const duration = performance.now() - start;

      if (duration > 16) { // Longer than one frame at 60fps
        console.warn(`⏱️ Slow measurement "${name}": ${duration.toFixed(2)}ms`);
      }

      return result;
    } catch (error) {
      console.error(`Measurement "${name}" failed:`, error);
      return null;
    }
  }

  private handleInfiniteLoop() {
    console.error('🚨 Infinite loop detected - attempting recovery');
    
    // Cancel any pending animation frames
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }

    // Clear any intervals and timeouts (this is aggressive but necessary)
    const highestTimeoutId = setTimeout(() => {}, 0);
    for (let i = 0; i < highestTimeoutId; i++) {
      clearTimeout(i);
    }

    const highestIntervalId = setInterval(() => {}, 9999);
    for (let i = 0; i < highestIntervalId; i++) {
      clearInterval(i);
    }

    // Force garbage collection if available
    if ('gc' in window) {
      (window as unknown as { gc?: () => void }).gc?.();
    }
  }

  private optimizeLayout() {
    // Batch DOM reads and writes
    const elements = document.querySelectorAll('[data-performance-optimized]');
    
    // Use DocumentFragment for batch operations
    const fragment = document.createDocumentFragment();
    
    // Defer layout-triggering operations
    requestIdleCallback(() => {
      elements.forEach(element => {
        if (element.parentNode) {
          element.parentNode.removeChild(element);
          fragment.appendChild(element);
        }
      });
      
      document.body.appendChild(fragment);
    });
  }

  private handleMemoryPressure() {
    // Clear caches
    if ('caches' in window) {
      caches.keys().then(names => {
        names.forEach(name => {
          caches.delete(name);
        });
      });
    }

    // Clear any large data structures
    this.measurementLoops.clear();
    
    // Force garbage collection if available
    if ('gc' in window) {
      (window as unknown as { gc?: () => void }).gc?.();
    }

    // Suggest page reload for severe memory issues
    console.warn('Consider refreshing the page to free memory');
  }

  // Utility to check if browser supports certain features
  checkBrowserSupport() {
    const support = {
      performanceObserver: 'PerformanceObserver' in window,
      memory: 'memory' in performance,
      requestIdleCallback: 'requestIdleCallback' in window,
      intersectionObserver: 'IntersectionObserver' in window,
      resizeObserver: 'ResizeObserver' in window,
    };

    console.log('🔍 Browser Feature Support:', support);
    return support;
  }

  cleanup() {
    // Disconnect all observers
    this.observers.forEach(observer => {
      observer.disconnect();
    });
    this.observers.clear();
    
    // Clear measurement tracking
    this.measurementLoops.clear();
    
    // Cancel any pending animation frame
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
  }

  getPerformanceStats() {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    
    return {
      loadTime: navigation ? navigation.loadEventEnd - navigation.loadEventStart : 0,
      domContentLoaded: navigation ? navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart : 0,
      measurementLoops: Object.fromEntries(this.measurementLoops),
      memoryUsage: 'memory' in performance ? (() => {
        const perf = performance as unknown as { memory?: { usedJSHeapSize: number; totalJSHeapSize: number; jsHeapSizeLimit: number } };
        return perf.memory ? {
          used: Math.round(perf.memory.usedJSHeapSize / 1048576),
          total: Math.round(perf.memory.totalJSHeapSize / 1048576),
          limit: Math.round(perf.memory.jsHeapSizeLimit / 1048576),
        } : null;
      })() : null,
    };
  }
}

export const performanceManager = new PerformanceManager();
export default performanceManager;
