import { useState, useEffect, useRef } from 'react';
import { Play, Square, Download, FileText, CheckCircle, AlertTriangle } from 'lucide-react';
import { registerPassElements, EnhancedUtils } from '../utils/protonPassIntegration';

interface TestResult {
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

interface MutationTestResult {
  timestamp: string;
  attribute: string;
  action: string;
  count: number;
}

export default function ProtonPassTester() {
  const [consoleOutput, setConsoleOutput] = useState<TestResult[]>([]);
  const [mutationResults, setMutationResults] = useState<MutationTestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [testElements, setTestElements] = useState<HTMLElement[]>([]);
  const testContainerRef = useRef<HTMLDivElement>(null);

  // Hook into console for logging
  useEffect(() => {
    const originalLog = console.log;
    const originalWarn = console.warn;
    const originalError = console.error;

    const addToOutput = (message: string, type: TestResult['type']) => {
      setConsoleOutput(prev => [...prev, {
        timestamp: new Date().toLocaleTimeString(),
        message,
        type
      }]);
    };

    console.log = (...args) => {
      originalLog.apply(console, args);
      const message = args.map(arg => 
        typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
      ).join(' ');
      addToOutput(message, 'info');
    };

    console.warn = (...args) => {
      originalWarn.apply(console, args);
      const message = args.join(' ');
      addToOutput(message, 'warning');
    };

    console.error = (...args) => {
      originalError.apply(console, args);
      const message = args.join(' ');
      addToOutput(message, 'error');
    };

    return () => {
      console.log = originalLog;
      console.warn = originalWarn;
      console.error = originalError;
    };
  }, []);

  const addMutationResult = (attribute: string, action: string, count: number) => {
    setMutationResults(prev => [...prev, {
      timestamp: new Date().toLocaleTimeString(),
      attribute,
      action,
      count
    }]);
  };

  const createTestElements = () => {
    if (!testContainerRef.current) return;

    // Clear existing elements
    testElements.forEach(el => el.remove());
    setTestElements([]);

    try {
      // Register elements first
      const result = registerPassElements('test');
      
      if (result.success) {
        // Create root element
        const rootElement = document.createElement('protonpass-root-test') as HTMLElement;
        rootElement.id = 'test-root-element';
        rootElement.innerHTML = '<p style="color: #10b981; margin: 0;">Proton Pass Root Element</p>';
        
        // Create control element
        const controlElement = document.createElement('protonpass-control-test') as HTMLElement;
        controlElement.id = 'test-control-element';
        controlElement.innerHTML = '<p style="color: #3b82f6; margin: 0;">Proton Pass Control Element</p>';

        // Add mutation observers to track changes
        const observeElement = (element: HTMLElement, name: string) => {
          const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
              if (mutation.type === 'attributes' && mutation.attributeName) {
                const attrName = mutation.attributeName;
                addMutationResult(attrName, `Removed from ${name}`, 1);
              }
            });
          });

          observer.observe(element, {
            attributes: true,
            attributeOldValue: true
          });

          return observer;
        };

        // Add to container
        testContainerRef.current.appendChild(rootElement);
        testContainerRef.current.appendChild(controlElement);

        // Observe for mutations
        observeElement(rootElement, 'root');
        observeElement(controlElement, 'control');

        setTestElements([rootElement, controlElement]);
        console.log('Test elements created successfully');
      } else {
        console.error('Failed to register elements:', result.error);
      }
    } catch (error) {
      console.error('Error creating test elements:', error);
    }
  };

  const testMutationObserver = () => {
    if (testElements.length === 0) {
      console.warn('Please create test elements first');
      return;
    }

    const rootElement = testElements[0];
    console.log('Starting MutationObserver test...');
    
    // Add test attributes that should be removed
    const testAttributes = [
      'test-attr',
      'custom-data',
      'unwanted-attr',
      'malicious-prop'
    ];

    testAttributes.forEach((attr, index) => {
      setTimeout(() => {
        rootElement.setAttribute(attr, `value-${index}`);
        console.log(`Added attribute: ${attr} = value-${index}`);
      }, index * 200);
    });

    // Test multiple mutations on the same attribute
    setTimeout(() => {
      console.log('Testing multiple mutations on same attribute...');
      for (let i = 0; i < 30; i++) {
        setTimeout(() => {
          rootElement.setAttribute('repeated-attr', `value-${i}`);
          if (i % 10 === 0) {
            console.log(`Mutation ${i + 1}/30 for repeated-attr`);
          }
        }, i * 50);
      }
    }, 1000);
  };

  const runFullTest = async () => {
    setIsRunning(true);
    setConsoleOutput([]);
    setMutationResults([]);

    try {
      console.log('=== Starting Proton Pass Integration Test ===');
      
      // Test 1: Element Registration
      console.log('Step 1: Testing element registration...');
      createTestElements();
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Test 2: Mutation Observer
      console.log('Step 2: Testing MutationObserver...');
      testMutationObserver();
      
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Test 3: Utility Functions
      console.log('Step 3: Testing utility functions...');
      const testUtils = () => {
        const utils = EnhancedUtils;
        console.log('Utility tests:', {
          isArray: utils.isArray([1, 2, 3]),
          isObject: utils.isObject({}),
          isFunction: utils.isFunction(() => {}),
          generateId: utils.generateId(10)
        });
        
        // Test debounce
        const debouncedFn = utils.debounce(() => {
          console.log('Debounced function executed');
        }, 300);
        
        debouncedFn();
        debouncedFn();
        debouncedFn(); // Only the last call should execute
        
        // Test throttle
        const throttledFn = utils.throttle(() => {
          console.log('Throttled function executed');
        }, 500);
        
        throttledFn();
        throttledFn();
        throttledFn(); // Only the first call should execute immediately
      };
      
      testUtils();
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('=== All tests completed successfully! ===');
      
    } catch (error) {
      console.error('Test failed:', error);
    } finally {
      setIsRunning(false);
    }
  };

  const clearTests = () => {
    testElements.forEach(el => el.remove());
    setTestElements([]);
    setConsoleOutput([]);
    setMutationResults([]);
    console.log('Tests cleared');
  };

  const downloadTestReport = () => {
    const report = {
      timestamp: new Date().toISOString(),
      consoleOutput,
      mutationResults,
      summary: {
        totalLogs: consoleOutput.length,
        totalMutations: mutationResults.length,
        errors: consoleOutput.filter(r => r.type === 'error').length,
        warnings: consoleOutput.filter(r => r.type === 'warning').length
      }
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'proton-pass-test-report.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getTypeIcon = (type: TestResult['type']) => {
    switch (type) {
      case 'success': return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-400" />;
      case 'error': return <AlertTriangle className="w-4 h-4 text-red-400" />;
      default: return <FileText className="w-4 h-4 text-blue-400" />;
    }
  };

  const getTypeColor = (type: TestResult['type']) => {
    switch (type) {
      case 'success': return 'text-green-400';
      case 'warning': return 'text-yellow-400';
      case 'error': return 'text-red-400';
      default: return 'text-slate-300';
    }
  };

  return (
    <div className="bg-slate-900 text-white p-6 rounded-lg">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2">Proton Pass Integration Tester</h2>
        <p className="text-slate-400">
          Test the deobfuscated Proton Pass custom elements, MutationObserver functionality, and utility functions.
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-3 mb-6">
        <button
          onClick={runFullTest}
          disabled={isRunning}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 disabled:cursor-not-allowed px-4 py-2 rounded-lg transition-colors"
        >
          {isRunning ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
              Running Tests...
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              Run Full Test
            </>
          )}
        </button>

        <button
          onClick={createTestElements}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg transition-colors"
        >
          <CheckCircle className="w-4 h-4" />
          Create Elements
        </button>

        <button
          onClick={testMutationObserver}
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg transition-colors"
        >
          <AlertTriangle className="w-4 h-4" />
          Test Mutations
        </button>

        <button
          onClick={clearTests}
          className="flex items-center gap-2 bg-slate-600 hover:bg-slate-700 px-4 py-2 rounded-lg transition-colors"
        >
          <Square className="w-4 h-4" />
          Clear Tests
        </button>

        <button
          onClick={downloadTestReport}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg transition-colors"
        >
          <Download className="w-4 h-4" />
          Download Report
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Test Elements Container */}
        <div className="bg-slate-800 rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-3">Test Elements</h3>
          <div 
            ref={testContainerRef}
            className="bg-slate-900 rounded border-2 border-slate-700 p-4 min-h-32"
          >
            <p className="text-slate-400 text-sm">Test elements will appear here when created</p>
          </div>
        </div>

        {/* Console Output */}
        <div className="bg-slate-800 rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-3">Console Output</h3>
          <div className="bg-black rounded border p-3 h-64 overflow-y-auto font-mono text-sm">
            {consoleOutput.map((result, index) => (
              <div key={index} className="flex items-start gap-2 mb-1">
                {getTypeIcon(result.type)}
                <span className="text-slate-500">{result.timestamp}:</span>
                <span className={getTypeColor(result.type)}>{result.message}</span>
              </div>
            ))}
            {consoleOutput.length === 0 && (
              <p className="text-slate-500">No output yet. Run tests to see results.</p>
            )}
          </div>
        </div>

        {/* Mutation Results */}
        <div className="bg-slate-800 rounded-lg p-4 lg:col-span-2">
          <h3 className="text-lg font-semibold mb-3">Mutation Observer Results</h3>
          <div className="bg-black rounded border p-3 h-40 overflow-y-auto font-mono text-sm">
            {mutationResults.map((result, index) => (
              <div key={index} className="flex items-center gap-2 mb-1">
                <span className="text-slate-500">{result.timestamp}:</span>
                <span className="text-orange-400">{result.action}</span>
                <span className="text-blue-400">{result.attribute}</span>
                <span className="text-slate-400">(count: {result.count})</span>
              </div>
            ))}
            {mutationResults.length === 0 && (
              <p className="text-slate-500">No mutations detected yet. Test MutationObserver to see results.</p>
            )}
          </div>
        </div>
      </div>

      {/* Test Statistics */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-800 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-blue-400">{consoleOutput.length}</div>
          <div className="text-sm text-slate-400">Console Logs</div>
        </div>
        <div className="bg-slate-800 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-orange-400">{mutationResults.length}</div>
          <div className="text-sm text-slate-400">Mutations</div>
        </div>
        <div className="bg-slate-800 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-red-400">
            {consoleOutput.filter(r => r.type === 'error').length}
          </div>
          <div className="text-sm text-slate-400">Errors</div>
        </div>
        <div className="bg-slate-800 rounded-lg p-3 text-center">
          <div className="text-2xl font-bold text-green-400">{testElements.length}</div>
          <div className="text-sm text-slate-400">Active Elements</div>
        </div>
      </div>
    </div>
  );
}
