// Safe WebSocket connection manager

interface WebSocketConfig {
  url: string;
  protocols?: string | string[];
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
  timeout?: number;
}

class WebSocketManager {
  private ws: WebSocket | null = null;
  private config: Required<WebSocketConfig>;
  private reconnectAttempts = 0;
  private isConnected = false;
  private messageQueue: unknown[] = [];
  private eventListeners: Map<string, Array<(...args: unknown[]) => void>> = new Map();

  constructor(config: WebSocketConfig) {
    this.config = {
      reconnectInterval: 5000,
      maxReconnectAttempts: 5,
      timeout: 10000,
      protocols: [],
      ...config
    };
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        // Don't attempt to connect to external WebSocket services that might not exist
        if (this.config.url.includes('getmocha.com/socket')) {
          console.log('Skipping external WebSocket connection');
          resolve();
          return;
        }

        this.ws = new WebSocket(this.config.url, this.config.protocols);
        
        const timeout = setTimeout(() => {
          if (this.ws) {
            this.ws.close();
            reject(new Error('WebSocket connection timeout'));
          }
        }, this.config.timeout);

        this.ws.onopen = () => {
          clearTimeout(timeout);
          this.isConnected = true;
          this.reconnectAttempts = 0;
          console.log('WebSocket connected successfully');
          
          // Send queued messages
          this.processMessageQueue();
          
          this.emit('open');
          resolve();
        };

        this.ws.onclose = (event) => {
          clearTimeout(timeout);
          this.isConnected = false;
          console.log('WebSocket connection closed:', event.code, event.reason);
          
          this.emit('close', event);
          
          if (!event.wasClean && this.reconnectAttempts < this.config.maxReconnectAttempts) {
            this.scheduleReconnect();
          }
        };

        this.ws.onerror = (error) => {
          clearTimeout(timeout);
          console.log('WebSocket error (suppressed):', error);
          this.emit('error', error);
          
          // Don't reject on error, just log it
          if (this.reconnectAttempts === 0) {
            resolve(); // Resolve anyway to prevent blocking
          }
        };

        this.ws.onmessage = (event) => {
          this.emit('message', event.data);
        };

      } catch (error) {
        console.log('WebSocket connection failed:', error);
        resolve(); // Resolve anyway to prevent blocking
      }
    });
  }

  private scheduleReconnect() {
    this.reconnectAttempts++;
    console.log(`Scheduling WebSocket reconnect attempt ${this.reconnectAttempts}/${this.config.maxReconnectAttempts}`);
    
    setTimeout(() => {
      this.connect().catch(error => {
        console.log('WebSocket reconnect failed:', error);
      });
    }, this.config.reconnectInterval);
  }

  private processMessageQueue() {
    while (this.messageQueue.length > 0 && this.isConnected) {
      const message = this.messageQueue.shift();
      this.send(message);
    }
  }

  send(data: unknown) {
    if (this.isConnected && this.ws && this.ws.readyState === WebSocket.OPEN) {
      try {
        this.ws.send(JSON.stringify(data));
      } catch (error) {
        console.log('Failed to send WebSocket message:', error);
      }
    } else {
      // Queue message for later
      this.messageQueue.push(data);
    }
  }

  on(event: string, callback: (...args: unknown[]) => void) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event)!.push(callback);
  }

  off(event: string, callback: (...args: unknown[]) => void) {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  private emit(event: string, data?: unknown) {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      listeners.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.log('WebSocket event listener error:', error);
        }
      });
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.isConnected = false;
    this.messageQueue = [];
  }

  getState(): number {
    return this.ws ? this.ws.readyState : WebSocket.CLOSED;
  }

  isConnectionOpen(): boolean {
    return this.isConnected;
  }
}

export default WebSocketManager;
