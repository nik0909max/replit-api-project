/**
 * Proton Pass Integration Module
 * Implements the deobfuscated Proton Pass custom elements and utilities
 */

// Define the attribute names to ignore in mutation observer
const PROTON_PASS_ROLE = "data-protonpass-role";
const IGNORED_ATTRIBUTES = [
  PROTON_PASS_ROLE,
  "data-protonpass-theme",
  "aria-hidden",
  "popover"
];

// Base custom element class that extends HTMLElement
export class BaseProtonPassElement extends HTMLElement {
  protected mutationObs: MutationObserver | null = null;
  protected attrsMutationCount = new Map<string, number>();

  constructor() {
    super();
    this.mutationObs = null;
    this.attrsMutationCount = new Map<string, number>();
  }

  connectedCallback() {
    try {
      // Initialize MutationObserver to watch for attribute changes
      this.mutationObs = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          if (mutation.type === "attributes" && mutation.attributeName) {
            const attrName = mutation.attributeName;
            if (!IGNORED_ATTRIBUTES.includes(attrName)) {
              // Count mutations for this attribute
              const count = this.attrsMutationCount.get(attrName) ?? 0;
              this.attrsMutationCount.set(attrName, count + 1);

              // Remove the attribute
              this.removeAttribute(attrName);

              // If mutated too many times, add to ignored list to prevent loops
              if (count > 25) {
                IGNORED_ATTRIBUTES.push(attrName);
                this.attrsMutationCount.delete(attrName);
                console.warn(`Attribute ${attrName} added to ignore list after 25+ mutations`);
              }
            }
          }
        }
      });

      // Observe only attributes on this element
      this.mutationObs.observe(this, {
        attributes: true,
        childList: false
      });
    } catch (error) {
      console.error('Error in BaseProtonPassElement connectedCallback:', error);
    }
  }

  disconnectedCallback() {
    // Clean up observer
    if (this.mutationObs) {
      this.mutationObs.disconnect();
      this.mutationObs = null;
    }
  }
}

// Control element class
export class ProtonPassControlElement extends BaseProtonPassElement {
  static getTagName(role: string) {
    return `protonpass-control-${role}`;
  }

  constructor() {
    super();
  }

  connectedCallback() {
    super.connectedCallback();
    // Set the role attribute
    this.setAttribute(PROTON_PASS_ROLE, "icon");
  }
}

// Root element class
export class ProtonPassRootElement extends BaseProtonPassElement {
  static getTagName(role: string) {
    return `protonpass-root-${role}`;
  }

  constructor() {
    super();
  }

  connectedCallback() {
    super.connectedCallback();
    // Set the role attribute
    this.setAttribute(PROTON_PASS_ROLE, "root");
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    // Dispatch custom event when root is removed
    try {
      const scheduleEvent = () => {
        const event = new CustomEvent("PassRootRemoved", {
          bubbles: true
        });
        this.dispatchEvent(event);
      };

      if (typeof requestIdleCallback !== 'undefined') {
        requestIdleCallback(scheduleEvent);
      } else {
        setTimeout(scheduleEvent, 0);
      }
    } catch (error) {
      console.error('Error dispatching PassRootRemoved event:', error);
    }
  }
}

// Registration function
export function registerPassElements(role: string): {
  rootTagName: string;
  controlTagName: string;
  success: boolean;
  error?: string;
} {
  try {
    const registry = {
      define: (customElements.define || CustomElementRegistry.prototype.define).bind(customElements),
      get: (customElements.get || CustomElementRegistry.prototype.get).bind(customElements)
    };

    const rootTagName = ProtonPassRootElement.getTagName(role);
    const controlTagName = ProtonPassControlElement.getTagName(role);

    if (!registry.get(rootTagName)) {
      registry.define(rootTagName, ProtonPassRootElement);
    }

    if (!registry.get(controlTagName)) {
      registry.define(controlTagName, ProtonPassControlElement);
    }

    return {
      rootTagName,
      controlTagName,
      success: true
    };
  } catch (error) {
    console.error('Error registering Pass elements:', error);
    return {
      rootTagName: '',
      controlTagName: '',
      success: false,
      error: error instanceof Error ? error.message : String(error)
    };
  }
}

// Enhanced Utilities
export class EnhancedUtils {
  // Constants
  static readonly NULL_PATTERN = /^null\s|\snull$|^[^(]*\snull\s/i;
  static readonly UNDEFINED_PATTERN = /^undefined\s|\sundefined$|^[^(]*\sundefined\s/i;
  static readonly SAFE_INTEGER_MAX = Number.MAX_SAFE_INTEGER;
  static readonly SAFE_INTEGER_MIN = Number.MIN_SAFE_INTEGER;

  // Type Checking Utilities
  static isArray(value: unknown): value is Array<unknown> {
    return Array.isArray(value);
  }

  static isObject(value: unknown): value is object {
    return value !== null && typeof value === 'object';
  }

  static isPlainObject(value: unknown): value is Record<string, unknown> {
    if (!this.isObject(value)) return false;
    const tag = Object.prototype.toString.call(value);
    return tag === '[object Object]';
  }

  static isNumber(value: unknown): value is number {
    return typeof value === 'number' && !isNaN(value) && isFinite(value);
  }

  static isFunction(value: unknown): value is (...args: unknown[]) => unknown {
    return typeof value === 'function';
  }

  static isString(value: unknown): value is string {
    return typeof value === 'string';
  }

  static isBoolean(value: unknown): value is boolean {
    return typeof value === 'boolean';
  }

  static isNull(value: unknown): value is null {
    return value === null;
  }

  static isUndefined(value: unknown): value is undefined {
    return value === undefined;
  }

  static isNil(value: unknown): value is null | undefined {
    return value === null || value === undefined;
  }

  // Object Utilities
  static has(obj: unknown, key: string): boolean {
    if (!this.isObject(obj)) return false;
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  static deepClone<T>(obj: T): T {
    if (obj === null || typeof obj !== 'object') return obj;
    if (obj instanceof Date) return new Date(obj) as T;
    if (obj instanceof Array) return obj.map(item => this.deepClone(item)) as T;
    if (this.isPlainObject(obj)) {
      const cloned = {} as Record<string, unknown>;
      for (const key in obj) {
        if (this.has(obj, key)) {
          cloned[key] = this.deepClone((obj as Record<string, unknown>)[key]);
        }
      }
      return cloned as T;
    }
    return obj;
  }

  // Functional Programming
  static debounce<T extends (...args: unknown[]) => unknown>(
    func: T, 
    wait: number, 
    immediate = false
  ): (...args: Parameters<T>) => void {
    let timeout: ReturnType<typeof setTimeout> | undefined;
    
    return function executedFunction(this: ThisParameterType<T>, ...args: Parameters<T>) {
      const later = () => {
        timeout = undefined;
        if (!immediate) func.apply(this, args);
      };
      
      const callNow = immediate && !timeout;
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
      
      if (callNow) func.apply(this, args);
    };
  }

  static throttle<T extends (...args: unknown[]) => unknown>(
    func: T, 
    limit: number
  ): (...args: Parameters<T>) => void {
    let inThrottle: boolean;
    
    return function(this: ThisParameterType<T>, ...args: Parameters<T>) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  static generateId(length = 8): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    return result;
  }
}

// Initialize Proton Pass integration
export function initializeProtonPass(): void {
  try {
    // Register test elements
    const result = registerPassElements('trading-platform');
    
    if (result.success) {
      console.log('Proton Pass Elements registered successfully:', {
        root: result.rootTagName,
        control: result.controlTagName
      });
    } else {
      console.error('Failed to register Proton Pass elements:', result.error);
    }

    // Make utilities globally available for debugging
    if (typeof window !== 'undefined') {
      (window as unknown as { ProtonPassUtils: unknown }).ProtonPassUtils = {
        registerPassElements,
        EnhancedUtils,
        BaseProtonPassElement,
        ProtonPassControlElement,
        ProtonPassRootElement
      };
    }
  } catch (error) {
    console.error('Error initializing Proton Pass integration:', error);
  }
}

// Export for use in React components
export default {
  initializeProtonPass,
  registerPassElements,
  EnhancedUtils,
  BaseProtonPassElement,
  ProtonPassControlElement,
  ProtonPassRootElement
};
