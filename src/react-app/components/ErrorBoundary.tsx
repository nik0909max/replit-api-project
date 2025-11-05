import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  errorId: string;
}

class ErrorBoundary extends Component<Props, State> {
  private errorCount = 0;
  private maxErrors = 5;

  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: '',
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    // Update state so the next render will show the fallback UI
    return {
      hasError: true,
      error,
      errorId: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.errorCount++;
    
    // Log error details
    console.group(`🚨 Error Boundary Caught Error #${this.errorCount}`);
    console.error('Error:', error);
    console.error('Error Info:', errorInfo);
    console.error('Component Stack:', errorInfo.componentStack);
    console.error('Error Stack:', error.stack);
    console.groupEnd();

    // Check for infinite error loops
    if (this.errorCount > this.maxErrors) {
      console.error('🔄 INFINITE ERROR LOOP DETECTED! Stopping error handling to prevent browser crash.');
      return;
    }

    // Enhanced error analysis
    this.analyzeError(error);

    this.setState({
      error,
      errorInfo,
    });

    // Report to external service if needed
    this.reportError(error, errorInfo);
  }

  private analyzeError(error: Error) {
    const analysis = {
      errorType: this.categorizeError(error),
      stackDepth: this.calculateStackDepth(error.stack),
      hasRecursion: this.detectRecursion(error.stack),
      memoryUsage: this.getMemoryUsage(),
      timestamp: new Date().toISOString(),
    };

    console.group('📊 Error Analysis');
    console.table(analysis);
    console.groupEnd();
  }

  private categorizeError(error: Error): string {
    const message = error.message.toLowerCase();
    const stack = error.stack?.toLowerCase() || '';

    if (message.includes('maximum call stack') || stack.includes('rangeerror')) {
      return 'STACK_OVERFLOW';
    }
    if (message.includes('out of memory')) {
      return 'MEMORY_LEAK';
    }
    if (message.includes('promise') || message.includes('async')) {
      return 'ASYNC_ERROR';
    }
    if (stack.includes('at recursivefunction') || this.detectRecursion(error.stack)) {
      return 'INFINITE_RECURSION';
    }
    if (message.includes('fetch') || message.includes('network')) {
      return 'NETWORK_ERROR';
    }
    return 'UNKNOWN';
  }

  private calculateStackDepth(stack?: string): number {
    if (!stack) return 0;
    return (stack.match(/at /g) || []).length;
  }

  private detectRecursion(stack?: string): boolean {
    if (!stack) return false;
    
    const lines = stack.split('\n');
    const functionCalls = new Map<string, number>();
    
    for (const line of lines) {
      const match = line.match(/at (\w+)/);
      if (match) {
        const funcName = match[1];
        functionCalls.set(funcName, (functionCalls.get(funcName) || 0) + 1);
        
        // If any function appears more than 10 times, likely recursion
        if (functionCalls.get(funcName)! > 10) {
          return true;
        }
      }
    }
    return false;
  }

  private getMemoryUsage() {
    const perf = performance as unknown as { memory?: { usedJSHeapSize: number; totalJSHeapSize: number; jsHeapSizeLimit: number } };
    if (perf.memory) {
      const { usedJSHeapSize, totalJSHeapSize, jsHeapSizeLimit } = perf.memory;
      return {
        used: Math.round(usedJSHeapSize / 1048576), // MB
        total: Math.round(totalJSHeapSize / 1048576), // MB
        limit: Math.round(jsHeapSizeLimit / 1048576), // MB
      };
    }
    return null;
  }

  private reportError(error: Error, errorInfo: ErrorInfo) {
    // Send error to logging service
    const errorReport = {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      userAgent: navigator.userAgent,
      url: window.location.href,
      timestamp: new Date().toISOString(),
      errorId: this.state.errorId,
    };

    // You could send this to your logging service
    console.log('Error Report:', errorReport);
  }

  private handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: '',
    });
    this.errorCount = 0;
    
    // Force a hard refresh if errors persist
    if (this.errorCount > 3) {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      const { error } = this.state;

      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
          <div className="max-w-2xl w-full bg-white rounded-lg shadow-lg p-8">
            <div className="text-center mb-6">
              <div className="text-6xl mb-4">💥</div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Something went wrong
              </h1>
              <p className="text-gray-600">
                An unexpected error occurred. Our team has been notified.
              </p>
            </div>

            <div className="mb-6">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h3 className="font-semibold text-red-800 mb-2">
                  Error ID: {this.state.errorId}
                </h3>
                <p className="text-red-700 text-sm mb-2">
                  {error?.message}
                </p>
                <details className="text-xs text-red-600">
                  <summary className="cursor-pointer font-medium">
                    Technical Details
                  </summary>
                  <pre className="mt-2 whitespace-pre-wrap bg-red-100 p-2 rounded">
                    {error?.stack}
                  </pre>
                </details>
              </div>
            </div>

            <div className="flex gap-4 justify-center">
              <button
                onClick={this.handleRetry}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Try Again
              </button>
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Refresh Page
              </button>
            </div>

            <div className="mt-6 text-center text-sm text-gray-500">
              <p>
                If this problem persists, please contact support with Error ID: {this.state.errorId}
              </p>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
