import React, { useState, useCallback } from 'react';
import { Upload, FileText, CheckCircle, Code, Download, Zap, Shield, TestTube } from 'lucide-react';
import { CodeFixService, type CodeFixReport } from '../utils/codeFixReport';
import ProtonPassTester from '../components/ProtonPassTester';

export default function CodeAnalysis() {
  const [uploadedCode, setUploadedCode] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [report, setReport] = useState<CodeFixReport | null>(null);
  const [isReactCode, setIsReactCode] = useState(true);
  const [activeTab, setActiveTab] = useState<'analysis' | 'testing'>('analysis');

  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        setUploadedCode(content);
      };
      reader.readAsText(file);
    }
  }, []);

  const handleCodeAnalysis = useCallback(async () => {
    if (!uploadedCode.trim()) return;

    setIsAnalyzing(true);
    try {
      const analysisReport = await CodeFixService.fixCode(uploadedCode, isReactCode);
      setReport(analysisReport);
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setIsAnalyzing(false);
    }
  }, [uploadedCode, isReactCode]);

  const downloadReport = useCallback(() => {
    if (!report) return;

    const htmlReport = CodeFixService.generateHTMLReport(report);
    const blob = new Blob([htmlReport], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'code-fix-report.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [report]);

  const downloadFixedCode = useCallback(() => {
    if (!report) return;

    const blob = new Blob([report.beforeAfter.after], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fixed-code.js';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [report]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mb-4">
            <Code className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-4">
            JavaScript Code Analyzer & Tester
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Upload minified, obfuscated, or problematic JavaScript/React code for comprehensive analysis,
            cleaning, and optimization with detailed reporting. Test Proton Pass integration and deobfuscated code.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('analysis')}
              className={`px-6 py-2 rounded-md transition-all duration-200 flex items-center gap-2 ${activeTab === 'analysis'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                }`}
            >
              <Code className="w-4 h-4" />
              Code Analysis
            </button>
            <button
              onClick={() => setActiveTab('testing')}
              className={`px-6 py-2 rounded-md transition-all duration-200 flex items-center gap-2 ${activeTab === 'testing'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                }`}
            >
              <TestTube className="w-4 h-4" />
              Proton Pass Testing
            </button>
          </div>
        </div>

        {activeTab === 'analysis' ? (
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Upload Section */}
            <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-xl p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Upload Code
              </h2>

              {/* File Upload */}
              <div className="mb-4">
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-600 border-dashed rounded-lg cursor-pointer bg-slate-700/30 hover:bg-slate-700/50 transition-all duration-300">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <FileText className="w-8 h-8 mb-2 text-slate-400" />
                    <p className="mb-2 text-sm text-slate-400">
                      <span className="font-semibold">Click to upload</span> JavaScript file
                    </p>
                    <p className="text-xs text-slate-500">JS, JSX, TS, TSX files supported</p>
                  </div>
                  <input
                    type="file"
                    className="hidden"
                    accept=".js,.jsx,.ts,.tsx"
                    onChange={handleFileUpload}
                  />
                </label>
              </div>

              {/* Code Type Toggle */}
              <div className="mb-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isReactCode}
                    onChange={(e) => setIsReactCode(e.target.checked)}
                    className="rounded bg-slate-700 border-slate-600 text-blue-500 focus:ring-blue-500"
                  />
                  <span className="text-sm text-slate-300">React/JSX Code (enables React-specific analysis)</span>
                </label>
              </div>

              {/* Code Textarea */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Or paste your code directly:
                </label>
                <textarea
                  value={uploadedCode}
                  onChange={(e) => setUploadedCode(e.target.value)}
                  className="w-full h-40 px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                  placeholder="Paste your JavaScript/React code here..."
                />
              </div>

              {/* Analyze Button */}
              <button
                onClick={handleCodeAnalysis}
                disabled={!uploadedCode.trim() || isAnalyzing}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 disabled:from-slate-600 disabled:to-slate-600 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
              >
                {isAnalyzing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    Analyze & Fix Code
                  </>
                )}
              </button>
            </div>

            {/* Results Section */}
            <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-xl p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Analysis Results
              </h2>

              {!report ? (
                <div className="text-center py-12">
                  <Code className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400">Upload and analyze code to see results</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Summary Cards */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        <span className="text-sm font-medium text-green-400">Issues Fixed</span>
                      </div>
                      <div className="text-2xl font-bold text-white">
                        {report.originalAnalysis.issues.length - report.fixedAnalysis.issues.length}
                      </div>
                    </div>

                    <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Zap className="w-4 h-4 text-blue-400" />
                        <span className="text-sm font-medium text-blue-400">Complexity</span>
                      </div>
                      <div className="text-2xl font-bold text-white">
                        {report.fixedAnalysis.complexity}
                      </div>
                    </div>
                  </div>

                  {/* Status Indicators */}
                  <div className="flex flex-wrap gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${report.originalAnalysis.isMinified
                        ? 'bg-yellow-500/20 text-yellow-400'
                        : 'bg-green-500/20 text-green-400'
                      }`}>
                      {report.originalAnalysis.isMinified ? 'Was Minified' : 'Not Minified'}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${report.originalAnalysis.hasObfuscation
                        ? 'bg-red-500/20 text-red-400'
                        : 'bg-green-500/20 text-green-400'
                      }`}>
                      {report.originalAnalysis.hasObfuscation ? 'Had Obfuscation' : 'No Obfuscation'}
                    </span>
                    {report.sentryIssues.detected && (
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-500/20 text-purple-400">
                        Sentry Detected
                      </span>
                    )}
                  </div>

                  {/* Improvements List */}
                  <div>
                    <h3 className="text-sm font-medium text-slate-300 mb-3">Key Improvements:</h3>
                    <div className="space-y-2">
                      {report.improvements.slice(0, 5).map((improvement, index) => (
                        <div key={index} className="flex items-start gap-2 text-sm">
                          <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                          <span className="text-slate-300">{improvement}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Security & Performance */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h3 className="text-sm font-medium text-slate-300 mb-2 flex items-center gap-1">
                        <Shield className="w-4 h-4" />
                        Security Fixes
                      </h3>
                      <div className="text-lg font-bold text-green-400">
                        {report.securityFixes.length}
                      </div>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-slate-300 mb-2 flex items-center gap-1">
                        <Zap className="w-4 h-4" />
                        Performance
                      </h3>
                      <div className="text-lg font-bold text-blue-400">
                        {report.performanceImprovements.length}
                      </div>
                    </div>
                  </div>

                  {/* Download Buttons */}
                  <div className="flex gap-3">
                    <button
                      onClick={downloadFixedCode}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      Fixed Code
                    </button>
                    <button
                      onClick={downloadReport}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
                    >
                      <FileText className="w-4 h-4" />
                      Full Report
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="max-w-6xl mx-auto py-8">
            <ProtonPassTester />
          </div>
        )}

        {/* Additional Info */}
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <div className="bg-slate-800/30 backdrop-blur border border-slate-700 rounded-xl p-6">
            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mb-4">
              <Code className="w-6 h-6 text-blue-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Deobfuscation</h3>
            <p className="text-slate-400 text-sm">
              Automatically detects and removes obfuscation patterns, cleans minified code, and improves readability.
            </p>
          </div>

          <div className="bg-slate-800/30 backdrop-blur border border-slate-700 rounded-xl p-6">
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-4">
              <Shield className="w-6 h-6 text-green-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Security Analysis</h3>
            <p className="text-slate-400 text-sm">
              Identifies potential security vulnerabilities, XSS risks, and dangerous patterns in your code.
            </p>
          </div>

          <div className="bg-slate-800/30 backdrop-blur border border-slate-700 rounded-xl p-6">
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-4">
              <Zap className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold mb-2">React Integration</h3>
            <p className="text-slate-400 text-sm">
              Specialized analysis for React components, hooks, lifecycle methods, and Sentry error tracking.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
