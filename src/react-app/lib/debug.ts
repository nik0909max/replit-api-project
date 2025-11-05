// Debug utilities for preventing and detecting common issues
import { audioManager } from '@/react-app/utils/audioManager';
import { performanceManager } from '@/react-app/utils/performanceManager';

interface DebugConfig {
  enableLogging: boolean;
  maxCallStackDepth: number;
  asyncTimeout: number;
  memoryCheckInterval: number;
}

class DebugManager {
  private config: DebugConfig = {
    enableLogging: process.env.NODE_ENV === 'development',
    maxCallStackDepth: 100,
    asyncTimeout: 30000, // 30 seconds
    memoryCheckInterval: 60000, // 1 minute
  };

  private callStack: Map<string, number> = new Map();
  private activePromises: Set<Promise<unknown>> = new Set();
  private memoryCheckTimer?: NodeJS.Timeout;
  private isInitialized = false;

  init() {
    if (this.isInitialized) return;
    
    this.setupGlobalErrorHandlers();
    this.setupMemoryMonitoring();
    this.setupPerformanceMonitoring();
    this.suppressBrowserErrors();
    
    this.isInitialized = true;
    // Only log in development and only once per session
    if (this.config.enableLogging && !sessionStorage.getItem('debug_init_logged')) {
      this.log('🔧 Debug Manager initialized');
      sessionStorage.setItem('debug_init_logged', 'true');
    }
  }

  private suppressBrowserErrors() {
    // Additional error suppression beyond what's in main.tsx
    const originalError = console.error;
    console.error = (...args) => {
      const message = args.join(' ');
      
      // Suppress specific error types
      if (
        message.includes('Measure loop restarted') ||
        message.includes('WebSocket connection') ||
        message.includes('NotAllowedError: play()') ||
        message.includes('Origin trial controlled feature')
      ) {
        return; // Suppress these errors
      }
      
      originalError.apply(console, args);
    };
  }

  // Recursion prevention wrapper
  withRecursionGuard<T extends (...args: unknown[]) => unknown>(
    fn: T,
    name: string,
    maxDepth: number = this.config.maxCallStackDepth
  ): T {
    return ((...args: Parameters<T>) => {
      const currentDepth = this.callStack.get(name) || 0;
      
      if (currentDepth >= maxDepth) {
        const error = new Error(`Maximum recursion depth (${maxDepth}) exceeded for function: ${name}`);
        this.log(`🔄 RECURSION LIMIT HIT:`, error);
        throw error;
      }

      this.callStack.set(name, currentDepth + 1);
      
      try {
        const result = fn(...args);
        
        // Handle async functions
        if (result && typeof result.then === 'function') {
          return result.finally(() => {
            this.callStack.set(name, Math.max(0, (this.callStack.get(name) || 1) - 1));
          });
        }
        
        this.callStack.set(name, Math.max(0, currentDepth));
        return result;
      } catch (error) {
        this.callStack.set(name, Math.max(0, currentDepth));
        throw error;
      }
    }) as T;
  }

  // Async function wrapper with timeout and error handling
  withAsyncGuard<T>(
    promise: Promise<T>,
    name: string,
    timeout: number = this.config.asyncTimeout
  ): Promise<T> {
    const wrappedPromise = Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        setTimeout(() => {
          reject(new Error(`Async operation "${name}" timed out after ${timeout}ms`));
        }, timeout);
      })
    ]);

    this.activePromises.add(wrappedPromise);
    
    return wrappedPromise
      .finally(() => {
        this.activePromises.delete(wrappedPromise);
      })
      .catch((error) => {
        this.log(`⚠️ Async error in "${name}":`, error);
        throw error;
      });
  }

  // Memory leak detection
  private setupMemoryMonitoring() {
    if (typeof window === 'undefined') return;

    this.memoryCheckTimer = setInterval(() => {
      this.checkMemoryUsage();
    }, this.config.memoryCheckInterval);
  }

  private checkMemoryUsage() {
    const perf = performance as unknown as { memory?: { usedJSHeapSize: number; jsHeapSizeLimit: number } };
    if (perf.memory) {
      const usedMB = perf.memory.usedJSHeapSize / 1048576;
      const limitMB = perf.memory.jsHeapSizeLimit / 1048576;
      
      const usagePercent = (usedMB / limitMB) * 100;
      
      if (usagePercent > 80) {
        this.log(`🚨 HIGH MEMORY USAGE: ${usagePercent.toFixed(1)}% (${usedMB.toFixed(1)}MB / ${limitMB.toFixed(1)}MB)`);
        this.analyzeMemoryLeaks();
      }
      
      // Only log memory usage if it's concerning or in debug mode with verbose logging
      if (usagePercent > 50 || (this.config.enableLogging && Math.random() < 0.1)) {
        this.log(`💾 Memory: ${usedMB.toFixed(1)}MB / ${limitMB.toFixed(1)}MB (${usagePercent.toFixed(1)}%)`);
      }
    }
  }

  private analyzeMemoryLeaks() {
    this.log(`🔍 Active Promises: ${this.activePromises.size}`);
    this.log(`📞 Call Stack Depth:`, Object.fromEntries(this.callStack));
    
    // Check for long-running promises
    if (this.activePromises.size > 50) {
      this.log(`⚠️ HIGH NUMBER OF ACTIVE PROMISES: ${this.activePromises.size}`);
    }
  }

  // Global error handlers
  private setupGlobalErrorHandlers() {
    if (typeof window === 'undefined') return;

    window.addEventListener('error', (event) => {
      this.log('🚨 Global JavaScript Error:', {
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        error: event.error
      });
    });

    window.addEventListener('unhandledrejection', (event) => {
      this.log('🚨 Unhandled Promise Rejection:', event.reason);
      
      // Prevent the default browser behavior
      event.preventDefault();
    });
  }

  // Performance monitoring
  private setupPerformanceMonitoring() {
    if (typeof window === 'undefined' || !window.performance) return;

    // Monitor long tasks
    if ('PerformanceObserver' in window) {
      try {
        const observer = new PerformanceObserver((list) => {
          list.getEntries().forEach((entry) => {
            if (entry.duration > 50) { // Tasks longer than 50ms
              this.log(`⏱️ Long Task: ${entry.duration.toFixed(2)}ms`, entry);
            }
          });
        });
        
        observer.observe({ entryTypes: ['longtask'] });
      } catch (error) {
        this.log('Performance observer not supported:', error);
      }
    }
  }

  // Safe fetch wrapper
  safeFetch(url: string, options: RequestInit = {}): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.config.asyncTimeout);

    const fetchPromise = fetch(url, {
      ...options,
      signal: controller.signal,
    }).finally(() => {
      clearTimeout(timeoutId);
    });

    return this.withAsyncGuard(fetchPromise, `fetch(${url})`);
  }

  // Debugging utilities
  log(...args: unknown[]) {
    // Disable all debug logging in production and reduce in development
    if (!this.config.enableLogging || process.env.NODE_ENV === 'production') return;
    // Only log critical errors and warnings
    if (args[0] && (args[0].includes('🚨') || args[0].includes('⚠️'))) {
      console.log(`[Debug ${new Date().toISOString()}]`, ...args);
    }
  }

  getDebugInfo() {
    return {
      callStack: Object.fromEntries(this.callStack),
      activePromises: this.activePromises.size,
      memoryUsage: this.getMemoryInfo(),
      config: this.config,
    };
  }

  private getMemoryInfo() {
    const perf = performance as unknown as { memory?: { usedJSHeapSize: number; totalJSHeapSize: number; jsHeapSizeLimit: number } };
    if (perf.memory) {
      return {
        used: Math.round(perf.memory.usedJSHeapSize / 1048576),
        total: Math.round(perf.memory.totalJSHeapSize / 1048576),
        limit: Math.round(perf.memory.jsHeapSizeLimit / 1048576),
      };
    }
    return null;
  }

  cleanup() {
    if (this.memoryCheckTimer) {
      clearInterval(this.memoryCheckTimer);
    }
    this.activePromises.clear();
    this.callStack.clear();
    this.isInitialized = false;
    
    // Cleanup utility managers
    audioManager.cleanup();
    performanceManager.cleanup();
  }
}

// Create singleton instance
export const debugManager = new DebugManager();

// Utility functions
export const withRecursionGuard = debugManager.withRecursionGuard.bind(debugManager);
export const withAsyncGuard = debugManager.withAsyncGuard.bind(debugManager);
export const safeFetch = debugManager.safeFetch.bind(debugManager);

// Debug console commands (available in browser console)
if (typeof window !== 'undefined') {
  (window as unknown as { debugInfo: () => unknown; debugCleanup: () => void; debugInit: () => void }).debugInfo = () => debugManager.getDebugInfo();
  (window as unknown as { debugInfo: () => unknown; debugCleanup: () => void; debugInit: () => void }).debugCleanup = () => debugManager.cleanup();
  (window as unknown as { debugInfo: () => unknown; debugCleanup: () => void; debugInit: () => void }).debugInit = () => debugManager.init();
}

export default debugManager;
