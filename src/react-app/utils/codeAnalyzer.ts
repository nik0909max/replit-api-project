/**
 * Code Quality Analyzer and Deobfuscator
 * Analyzes and cleans up minified/obfuscated JavaScript code
 */

export interface CodeIssue {
  type: 'minification' | 'obfuscation' | 'syntax' | 'performance' | 'security';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  line?: number;
  suggestion?: string;
}

export interface AnalysisResult {
  issues: CodeIssue[];
  suggestions: string[];
  cleanedCode?: string;
  isMinified: boolean;
  hasObfuscation: boolean;
  complexity: number;
}

export class CodeAnalyzer {
  private static readonly MINIFICATION_PATTERNS = [
    /^[a-z]$/, // Single character variables
    /\w{1,2}/, // Very short variable names
    /[a-zA-Z_$][a-zA-Z0-9_$]{0,2}/, // Short identifiers
    /;\s*$/, // Semicolons at end of lines
    /\{\s*\}/, // Empty blocks
  ];

  private static readonly OBFUSCATION_PATTERNS = [
    /\\x[0-9a-fA-F]{2}/, // Hex escape sequences
    /\\u[0-9a-fA-F]{4}/, // Unicode escape sequences
    /eval\s*\(/, // Eval usage
    /Function\s*\(/, // Function constructor
    /String\.fromCharCode/, // Character code conversion
    /\[\s*["']constructor["']\s*\]/, // Constructor access
    /window\[["'][^"']*["']\]/, // Dynamic window access
  ];

  private static readonly SENTRY_PATTERNS = [
    /Sentry\.init/, // Sentry initialization
    /captureException/, // Error capturing
    /captureMessage/, // Message capturing
    /withScope/, // Sentry scope
    /@sentry\//, // Sentry imports
  ];

  static analyzeCode(code: string): AnalysisResult {
    const issues: CodeIssue[] = [];
    const suggestions: string[] = [];
    let cleanedCode = code;

    // Check for minification
    const isMinified = this.checkMinification(code);
    if (isMinified) {
      issues.push({
        type: 'minification',
        severity: 'medium',
        message: 'Code appears to be minified',
        suggestion: 'Use source maps or unminified version for debugging'
      });
    }

    // Check for obfuscation
    const hasObfuscation = this.checkObfuscation(code);
    if (hasObfuscation) {
      issues.push({
        type: 'obfuscation',
        severity: 'high',
        message: 'Code contains obfuscation patterns',
        suggestion: 'Review and deobfuscate for security and maintainability'
      });
    }

    // Check for Sentry integration
    const hasSentry = this.checkSentryIntegration(code);
    if (hasSentry) {
      suggestions.push('Sentry integration detected - ensure proper error handling setup');
    }

    // Calculate complexity
    const complexity = this.calculateComplexity(code);

    // Attempt to clean the code if needed
    if (isMinified || hasObfuscation) {
      cleanedCode = this.cleanCode(code);
    }

    // Check for syntax issues
    const syntaxIssues = this.checkSyntax(code);
    issues.push(...syntaxIssues);

    // Performance checks
    const performanceIssues = this.checkPerformance(code);
    issues.push(...performanceIssues);

    return {
      issues,
      suggestions,
      cleanedCode: cleanedCode !== code ? cleanedCode : undefined,
      isMinified,
      hasObfuscation,
      complexity
    };
  }

  private static checkMinification(code: string): boolean {
    const lines = code.split('\n');
    
    // Check for very long lines (typical of minified code)
    const hasLongLines = lines.some(line => line.length > 500);
    
    // Check for lack of indentation
    const hasNoIndentation = lines.filter(line => line.trim().length > 0)
      .every(line => !line.startsWith(' ') && !line.startsWith('\t'));
    
    // Check for short variable names
    const hasShortVars = this.MINIFICATION_PATTERNS.some(pattern => 
      pattern.test(code)
    );

    return hasLongLines && (hasNoIndentation || hasShortVars);
  }

  private static checkObfuscation(code: string): boolean {
    return this.OBFUSCATION_PATTERNS.some(pattern => pattern.test(code));
  }

  private static checkSentryIntegration(code: string): boolean {
    return this.SENTRY_PATTERNS.some(pattern => pattern.test(code));
  }

  private static calculateComplexity(code: string): number {
    // Simple cyclomatic complexity calculation
    const keywords = [
      'if', 'else', 'while', 'for', 'switch', 'case', 'catch', 'try'
    ];
    
    let complexity = 1; // Base complexity
    
    keywords.forEach(keyword => {
      const regex = new RegExp(`\\b${keyword}\\b`, 'g');
      const matches = code.match(regex);
      if (matches) {
        complexity += matches.length;
      }
    });

    return complexity;
  }

  private static checkSyntax(code: string): CodeIssue[] {
    const issues: CodeIssue[] = [];
    
    // Check for common syntax issues
    const syntaxChecks = [
      {
        pattern: /\)\s*{/g,
        issue: 'Missing semicolon before opening brace',
        severity: 'low' as const
      },
      {
        pattern: /=\s*=\s*=/g,
        issue: 'Use strict equality (===) instead of loose equality (==)',
        severity: 'medium' as const
      },
      {
        pattern: /var\s+/g,
        issue: 'Use let/const instead of var',
        severity: 'low' as const
      },
      {
        pattern: /console\.log/g,
        issue: 'Remove console.log statements in production',
        severity: 'low' as const
      }
    ];

    syntaxChecks.forEach(check => {
      const matches = code.match(check.pattern);
      if (matches) {
        issues.push({
          type: 'syntax',
          severity: check.severity,
          message: check.issue,
          suggestion: `Found ${matches.length} occurrences`
        });
      }
    });

    return issues;
  }

  private static checkPerformance(code: string): CodeIssue[] {
    const issues: CodeIssue[] = [];
    
    // Check for performance anti-patterns
    const performanceChecks = [
      {
        pattern: /document\.getElementById/g,
        issue: 'Repeated DOM queries can be cached',
        severity: 'medium' as const
      },
      {
        pattern: /\.innerHTML\s*=/g,
        issue: 'innerHTML can be unsafe and slow',
        severity: 'medium' as const
      },
      {
        pattern: /new\s+Date\(\)/g,
        issue: 'Repeated Date object creation',
        severity: 'low' as const
      }
    ];

    performanceChecks.forEach(check => {
      const matches = code.match(check.pattern);
      if (matches && matches.length > 3) {
        issues.push({
          type: 'performance',
          severity: check.severity,
          message: check.issue,
          suggestion: `Found ${matches.length} occurrences - consider optimization`
        });
      }
    });

    return issues;
  }

  private static cleanCode(code: string): string {
    let cleaned = code;

    // Basic formatting improvements
    cleaned = cleaned
      // Add line breaks after semicolons
      .replace(/;(?!\s*$)/g, ';\n')
      // Add spaces around operators
      .replace(/([=+\-*/<>!])([^=])/g, '$1 $2')
      .replace(/([^=])([=+\-*/<>!])/g, '$1 $2')
      // Format braces
      .replace(/\{/g, ' {\n')
      .replace(/\}/g, '\n}\n')
      // Remove excessive whitespace
      .replace(/\n\s*\n/g, '\n')
      .trim();

    return cleaned;
  }

  static generateReport(analysis: AnalysisResult): string {
    let report = '=== Code Analysis Report ===\n\n';

    report += `Minified: ${analysis.isMinified ? 'Yes' : 'No'}\n`;
    report += `Obfuscated: ${analysis.hasObfuscation ? 'Yes' : 'No'}\n`;
    report += `Complexity Score: ${analysis.complexity}\n\n`;

    if (analysis.issues.length > 0) {
      report += '=== Issues Found ===\n';
      analysis.issues.forEach((issue, index) => {
        report += `${index + 1}. [${issue.severity.toUpperCase()}] ${issue.message}\n`;
        if (issue.suggestion) {
          report += `   Suggestion: ${issue.suggestion}\n`;
        }
        report += '\n';
      });
    }

    if (analysis.suggestions.length > 0) {
      report += '=== Suggestions ===\n';
      analysis.suggestions.forEach((suggestion, index) => {
        report += `${index + 1}. ${suggestion}\n`;
      });
      report += '\n';
    }

    return report;
  }
}

// React-specific analyzer
export class ReactCodeAnalyzer {
  static analyzeReactCode(code: string): AnalysisResult {
    const baseAnalysis = CodeAnalyzer.analyzeCode(code);
    const reactIssues: CodeIssue[] = [];

    // React-specific checks
    const reactChecks = [
      {
        pattern: /class\s+\w+\s+extends\s+Component/g,
        issue: 'Consider using functional components with hooks',
        severity: 'low' as const
      },
      {
        pattern: /componentWillMount|componentWillReceiveProps|componentWillUpdate/g,
        issue: 'Deprecated lifecycle methods detected',
        severity: 'high' as const
      },
      {
        pattern: /dangerouslySetInnerHTML/g,
        issue: 'Potential XSS vulnerability',
        severity: 'critical' as const
      },
      {
        pattern: /React\.createElement/g,
        issue: 'Direct createElement usage - consider JSX',
        severity: 'low' as const
      }
    ];

    reactChecks.forEach(check => {
      const matches = code.match(check.pattern);
      if (matches) {
        reactIssues.push({
          type: 'syntax',
          severity: check.severity,
          message: check.issue,
          suggestion: `Found ${matches.length} occurrences`
        });
      }
    });

    return {
      ...baseAnalysis,
      issues: [...baseAnalysis.issues, ...reactIssues]
    };
  }
}
