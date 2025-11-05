import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/react-app/index.css";
import App from "@/react-app/App.tsx";
import ErrorBoundary from "@/react-app/components/ErrorBoundary";
import DevAdminProvider from "@/react-app/components/DevAdminProvider";
import debugManager from "@/react-app/lib/debug";
import { initializeProtonPass } from "@/react-app/utils/protonPassIntegration";

// Initialize debug manager
debugManager.init();

// Initialize Proton Pass integration
initializeProtonPass();

// Fix browser API issues
const suppressBrowserErrors = () => {
  // Suppress origin trial warnings
  const originalConsoleWarn = console.warn;
  const originalConsoleError = console.error;
  
  console.warn = (...args) => {
    const message = args.join(' ');
    if (message.includes('Origin trial controlled feature not enabled') ||
        message.includes('rewriter') ||
        message.includes('writer') ||
        message.includes('Missing `Description`') ||
        message.includes('DialogContent')) {
      return; // Suppress these warnings
    }
    originalConsoleWarn.apply(console, args);
  };

  console.error = (...args) => {
    const message = args.join(' ');
    if (message.includes('Origin trial controlled feature not enabled') ||
        message.includes('rewriter') ||
        message.includes('writer')) {
      return; // Suppress these errors
    }
    originalConsoleError.apply(console, args);
  };

  // Prevent audio autoplay errors
  const originalAudioPlay = HTMLAudioElement.prototype.play;
  HTMLAudioElement.prototype.play = function() {
    const playPromise = originalAudioPlay.call(this);
    if (playPromise !== undefined) {
      return playPromise.catch(error => {
        if (error.name === 'NotAllowedError') {
          console.log('Audio autoplay blocked - user interaction required');
          return Promise.resolve();
        }
        throw error;
      });
    }
    return playPromise;
  };

  // Handle WebSocket connection failures gracefully
  (window as unknown as { WebSocket: typeof WebSocket }).WebSocket = class extends WebSocket {
    constructor(url: string | URL, protocols?: string | string[]) {
      super(url, protocols);
      
      this.addEventListener('error', () => {
        console.log('WebSocket connection failed (suppressed):', url);
      });
    }
  };

  // Prevent measurement loops
  let measureLoopCount = 0;
  const originalRequestAnimationFrame = window.requestAnimationFrame;
  window.requestAnimationFrame = (callback) => {
    return originalRequestAnimationFrame(() => {
      measureLoopCount++;
      if (measureLoopCount > 1000) {
        console.warn('Potential infinite animation loop detected - throttling');
        setTimeout(() => {
          measureLoopCount = 0;
          callback(performance.now());
        }, 100);
      } else {
        callback(performance.now());
      }
    });
  };

  // Reset measure loop count periodically
  setInterval(() => {
    measureLoopCount = 0;
  }, 5000);
};

// Apply fixes
suppressBrowserErrors();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <DevAdminProvider>
        <App />
      </DevAdminProvider>
    </ErrorBoundary>
  </StrictMode>
);
