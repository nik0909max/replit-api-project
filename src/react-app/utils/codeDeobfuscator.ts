/**
 * JavaScript Code Deobfuscator
 * Cleans up and deobfuscates minified/obfuscated JavaScript code
 */

export interface DeobfuscationOptions {
  removeComments?: boolean;
  formatCode?: boolean;
  expandShortNames?: boolean;
  removeConsoleStatements?: boolean;
  convertToModern?: boolean;
}

export class CodeDeobfuscator {
  private static readonly COMMON_OBFUSCATED_NAMES = new Map([
    ['_0x', 'var'],
    ['_0x1', 'func'],
    ['_0x2', 'obj'],
    ['_0x3', 'str'],
    ['_0x4', 'num'],
    ['_0x5', 'bool'],
    ['$', 'element'],
    ['$$', 'elements'],
    ['_', 'utils'],
    ['__', 'private'],
  ]);

  private static readonly REACT_PATTERNS = new Map([
    [/React\.createElement\(/g, 'React.createElement('],
    [/\.Component\b/g, '.Component'],
    [/\.PureComponent\b/g, '.PureComponent'],
    [/useState\(/g, 'useState('],
    [/useEffect\(/g, 'useEffect('],
    [/useContext\(/g, 'useContext('],
    [/useMemo\(/g, 'useMemo('],
    [/useCallback\(/g, 'useCallback('],
  ]);

  static deobfuscate(code: string, options: DeobfuscationOptions = {}): string {
    const {
      removeComments = true,
      formatCode = true,
      expandShortNames = true,
      removeConsoleStatements = false,
      convertToModern = true
    } = options;

    let deobfuscated = code;

    // Step 1: Remove comments if requested
    if (removeComments) {
      deobfuscated = this.removeComments(deobfuscated);
    }

    // Step 2: Decode hex and unicode escapes
    deobfuscated = this.decodeEscapes(deobfuscated);

    // Step 3: Expand shortened variable names
    if (expandShortNames) {
      deobfuscated = this.expandVariableNames(deobfuscated);
    }

    // Step 4: Format the code
    if (formatCode) {
      deobfuscated = this.formatCode(deobfuscated);
    }

    // Step 5: Convert to modern JavaScript
    if (convertToModern) {
      deobfuscated = this.convertToModernJS(deobfuscated);
    }

    // Step 6: Remove console statements if requested
    if (removeConsoleStatements) {
      deobfuscated = this.removeConsoleStatements(deobfuscated);
    }

    // Step 7: Clean up React patterns
    deobfuscated = this.cleanReactPatterns(deobfuscated);

    return deobfuscated;
  }

  private static removeComments(code: string): string {
    // Remove single-line comments
    code = code.replace(/\/\/.*$/gm, '');
    
    // Remove multi-line comments
    code = code.replace(/\/\*[\s\S]*?\*\//g, '');
    
    return code;
  }

  private static decodeEscapes(code: string): string {
    // Decode hex escapes
    code = code.replace(/\\x([0-9a-fA-F]{2})/g, (_, hex) => {
      return String.fromCharCode(parseInt(hex, 16));
    });

    // Decode unicode escapes
    code = code.replace(/\\u([0-9a-fA-F]{4})/g, (_, unicode) => {
      return String.fromCharCode(parseInt(unicode, 16));
    });

    // Decode octal escapes
    code = code.replace(/\\([0-7]{1,3})/g, (_, octal) => {
      return String.fromCharCode(parseInt(octal, 8));
    });

    return code;
  }

  private static expandVariableNames(code: string): string {
    // Replace common obfuscated patterns
    this.COMMON_OBFUSCATED_NAMES.forEach((replacement, pattern) => {
      const regex = new RegExp(pattern, 'g');
      code = code.replace(regex, replacement);
    });

    // Expand single-character variables in function parameters
    code = code.replace(/function\s*\(([a-z,\s]+)\)/g, (_, params: string) => {
      const expandedParams = params.split(',').map((param: string, index: number) => {
        const trimmed = param.trim();
        if (trimmed.length === 1 && /[a-z]/.test(trimmed)) {
          return `param${index + 1}`;
        }
        return trimmed;
      }).join(', ');
      return `function(${expandedParams})`;
    });

    return code;
  }

  private static formatCode(code: string): string {
    let formatted = code;

    // Add proper spacing around operators
    formatted = formatted.replace(/([=+\-*/%<>!&|])([^=])/g, '$1 $2');
    formatted = formatted.replace(/([^=])([=+\-*/%<>!&|])/g, '$1 $2');

    // Fix double spaces
    formatted = formatted.replace(/  +/g, ' ');

    // Add line breaks after semicolons (but not in for loops)
    formatted = formatted.replace(/;(?![^()]*\))/g, ';\n');

    // Format braces
    formatted = formatted.replace(/\{/g, ' {\n');
    formatted = formatted.replace(/\}/g, '\n}\n');

    // Add proper indentation
    const lines = formatted.split('\n');
    let indentLevel = 0;
    const indentedLines = lines.map(line => {
      const trimmedLine = line.trim();
      if (!trimmedLine) return '';

      if (trimmedLine.includes('}')) {
        indentLevel = Math.max(0, indentLevel - 1);
      }

      const indentedLine = '  '.repeat(indentLevel) + trimmedLine;

      if (trimmedLine.includes('{')) {
        indentLevel++;
      }

      return indentedLine;
    });

    formatted = indentedLines.join('\n');

    // Clean up extra newlines
    formatted = formatted.replace(/\n{3,}/g, '\n\n');

    return formatted.trim();
  }

  private static convertToModernJS(code: string): string {
    let modern = code;

    // Convert var to let/const (simple heuristic)
    modern = modern.replace(/\bvar\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=/g, 'const $1 =');
    modern = modern.replace(/\bvar\s+([a-zA-Z_$][a-zA-Z0-9_$]*);/g, 'let $1;');

    // Convert function expressions to arrow functions (simple cases)
    modern = modern.replace(/function\s*\(([^)]*)\)\s*\{([^}]*)\}/g, '($1) => {$2}');

    // Convert string concatenation to template literals (simple cases)
    modern = modern.replace(/"([^"]*)" \+ ([a-zA-Z_$][a-zA-Z0-9_$]*) \+ "([^"]*)"/g, '`$1${$2}$3`');

    return modern;
  }

  private static removeConsoleStatements(code: string): string {
    // Remove console.log, console.warn, console.error, etc.
    return code.replace(/console\.[a-zA-Z]+\([^;]*\);?/g, '');
  }

  private static cleanReactPatterns(code: string): string {
    let cleaned = code;

    // Clean up React patterns
    this.REACT_PATTERNS.forEach((replacement, pattern) => {
      cleaned = cleaned.replace(pattern, replacement.toString());
    });

    // Fix React component definitions
    cleaned = cleaned.replace(/React\.createClass\(/g, 'class Component extends React.Component {\nrender() {\nreturn (');

    // Convert React.createElement to JSX-like syntax in comments
    cleaned = cleaned.replace(/React\.createElement\(["']([^"']+)["'],\s*([^,)]+),?\s*([^)]*)\)/g, 
      '/* <$1 {...$2}>$3</$1> */');

    return cleaned;
  }

  static beautifyReactCode(code: string): string {
    const options: DeobfuscationOptions = {
      removeComments: false,
      formatCode: true,
      expandShortNames: true,
      removeConsoleStatements: true,
      convertToModern: true
    };

    let beautified = this.deobfuscate(code, options);

    // Add React-specific improvements
    beautified = this.addReactComments(beautified);
    beautified = this.improveReactStructure(beautified);

    return beautified;
  }

  private static addReactComments(code: string): string {
    let commented = code;

    // Add comments for React lifecycle methods
    const lifecycleMethods = [
      'componentDidMount',
      'componentDidUpdate',
      'componentWillUnmount',
      'shouldComponentUpdate',
      'getSnapshotBeforeUpdate'
    ];

    lifecycleMethods.forEach(method => {
      const regex = new RegExp(`(${method}\\s*\\([^)]*\\)\\s*\\{)`, 'g');
      commented = commented.replace(regex, `// React lifecycle method\n$1`);
    });

    // Add comments for hooks
    const hooks = ['useState', 'useEffect', 'useContext', 'useMemo', 'useCallback'];
    hooks.forEach(hook => {
      const regex = new RegExp(`(const\\s+[^=]*=\\s*${hook}\\()`, 'g');
      commented = commented.replace(regex, `// React hook\n$1`);
    });

    return commented;
  }

  private static improveReactStructure(code: string): string {
    let improved = code;

    // Group imports at the top
    const importStatements = improved.match(/import\s+[^;]+;/g) || [];
    const codeWithoutImports = improved.replace(/import\s+[^;]+;/g, '');

    if (importStatements.length > 0) {
      improved = importStatements.join('\n') + '\n\n' + codeWithoutImports;
    }

    // Add component structure comments
    improved = improved.replace(/(class\s+\w+\s+extends\s+[^{]+\{)/g, 
      '/**\n * React Component\n */\n$1');

    improved = improved.replace(/(function\s+\w+\s*\([^)]*\)\s*\{)/g, 
      '/**\n * React Functional Component\n */\n$1');

    return improved;
  }

  static analyzeSentryIntegration(code: string): {
    hasSentry: boolean;
    sentryFeatures: string[];
    suggestions: string[];
  } {
    const sentryFeatures: string[] = [];
    const suggestions: string[] = [];

    // Check for Sentry features
    const features = [
      { pattern: /Sentry\.init/, name: 'Initialization' },
      { pattern: /captureException/, name: 'Exception Capturing' },
      { pattern: /captureMessage/, name: 'Message Capturing' },
      { pattern: /addBreadcrumb/, name: 'Breadcrumbs' },
      { pattern: /setTag/, name: 'Tags' },
      { pattern: /setUser/, name: 'User Context' },
      { pattern: /withScope/, name: 'Scoped Context' }
    ];

    features.forEach(feature => {
      if (feature.pattern.test(code)) {
        sentryFeatures.push(feature.name);
      }
    });

    const hasSentry = sentryFeatures.length > 0;

    if (hasSentry) {
      suggestions.push('Sentry integration detected');
      
      if (!sentryFeatures.includes('Initialization')) {
        suggestions.push('Consider proper Sentry initialization');
      }
      
      if (!sentryFeatures.includes('User Context')) {
        suggestions.push('Consider adding user context for better error tracking');
      }
      
      if (!sentryFeatures.includes('Breadcrumbs')) {
        suggestions.push('Consider adding breadcrumbs for better debugging');
      }
    }

    return {
      hasSentry,
      sentryFeatures,
      suggestions
    };
  }
}

// Utility function to process uploaded files
export function processJavaScriptFile(content: string): {
  analysis: unknown;
  deobfuscated: string;
  sentryAnalysis: unknown;
} {
  // Analyze the code (placeholder for now)
  const analysis = { issues: [], suggestions: [] };
  
  // Deobfuscate the code
  const deobfuscated = CodeDeobfuscator.deobfuscate(content, {
    removeComments: false,
    formatCode: true,
    expandShortNames: true,
    removeConsoleStatements: false,
    convertToModern: true
  });

  // Analyze Sentry integration
  const sentryAnalysis = CodeDeobfuscator.analyzeSentryIntegration(content);

  return {
    analysis,
    deobfuscated,
    sentryAnalysis
  };
}
