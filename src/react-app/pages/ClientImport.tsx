import React, { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, Download, AlertCircle, CheckCircle2, XCircle, Users, RefreshCw, Settings } from 'lucide-react';

interface ImportResult {
  success: boolean;
  message: string;
  results: {
    total: number;
    successful: number;
    skipped: number;
    failed: number;
    errors: Array<{ row: number; email?: string; error: string }>;
    importedClients: Array<{ email: string; password?: string; name: string }>;
  };
}

export default function ClientImport() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [duplicateHandling, setDuplicateHandling] = useState<'skip' | 'update'>('skip');
  const [generatePasswords, setGeneratePasswords] = useState(true);
  const [showImportedDetails, setShowImportedDetails] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const fileName = file.name.toLowerCase();
      if (!fileName.endsWith('.xlsx') && !fileName.endsWith('.xls') && !fileName.endsWith('.csv')) {
        alert('Please select a valid Excel file (.xlsx, .xls) or CSV file.');
        return;
      }
      setSelectedFile(file);
      setImportResult(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      alert('Please select a file to upload');
      return;
    }

    setIsUploading(true);
    setImportResult(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('duplicateHandling', duplicateHandling);
      formData.append('generatePasswords', generatePasswords.toString());

      const response = await fetch('/api/admin/clients/import', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to import clients');
      }

      setImportResult(data);
    } catch (error) {
      console.error('Import error:', error);
      setImportResult({
        success: false,
        message: error instanceof Error ? error.message : 'Failed to import clients',
        results: {
          total: 0,
          successful: 0,
          skipped: 0,
          failed: 0,
          errors: [],
          importedClients: []
        }
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setImportResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const downloadTemplate = () => {
    // Create a template CSV content
    const templateContent = `Email,First Name,Last Name,Phone,Country,Address,City,Postal Code,Initial Balance,Password
john.doe@example.com,John,Doe,+1234567890,United States,123 Main St,New York,10001,1000,
jane.smith@example.com,Jane,Smith,+0987654321,Canada,456 Oak Ave,Toronto,M5H2N2,2500,SecurePass123`;

    const blob = new Blob([templateContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'client_import_template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const downloadImportedCredentials = () => {
    if (!importResult?.results.importedClients.length) return;

    let csvContent = 'Email,Name,Password\n';
    importResult.results.importedClients.forEach(client => {
      csvContent += `${client.email},"${client.name}",${client.password || 'Not generated'}\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `imported_clients_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <Users className="h-8 w-8 text-blue-600" />
            Import Clients
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Bulk import clients from Excel or CSV files
          </p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Import Configuration */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Import Configuration
              </h2>

              {/* File Upload */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Select File
                </label>
                <div className="flex items-center gap-4">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="file-upload"
                  />
                  <label
                    htmlFor="file-upload"
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer transition"
                  >
                    <Upload className="h-4 w-4" />
                    Choose File
                  </label>
                  {selectedFile && (
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                      <FileSpreadsheet className="h-4 w-4" />
                      <span className="text-sm">{selectedFile.name}</span>
                      <button
                        onClick={() => {
                          setSelectedFile(null);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="text-red-500 hover:text-red-600 ml-2"
                      >
                        <XCircle className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Import Options */}
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Duplicate Handling
                  </label>
                  <select
                    value={duplicateHandling}
                    onChange={(e) => setDuplicateHandling(e.target.value as 'skip' | 'update')}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="skip">Skip Duplicates</option>
                    <option value="update">Update Existing</option>
                  </select>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    How to handle clients with existing email addresses
                  </p>
                </div>

                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={generatePasswords}
                      onChange={(e) => setGeneratePasswords(e.target.checked)}
                      className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Auto-generate passwords for clients without passwords
                    </span>
                  </label>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 ml-6">
                    Secure passwords will be generated and displayed after import
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-4">
                <button
                  onClick={handleUpload}
                  disabled={!selectedFile || isUploading}
                  className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-medium transition ${
                    !selectedFile || isUploading
                      ? 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {isUploading ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Importing...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      Start Import
                    </>
                  )}
                </button>

                {importResult && (
                  <button
                    onClick={handleReset}
                    className="px-6 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            {/* Import Results */}
            {importResult && (
              <div className="mt-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                  Import Results
                </h2>

                {/* Summary Stats */}
                <div className="grid grid-cols-4 gap-4 mb-6">
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                    <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">Total Rows</p>
                    <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                      {importResult.results.total}
                    </p>
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                    <p className="text-sm text-green-600 dark:text-green-400 font-medium">Successful</p>
                    <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                      {importResult.results.successful}
                    </p>
                  </div>
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4">
                    <p className="text-sm text-yellow-600 dark:text-yellow-400 font-medium">Skipped</p>
                    <p className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">
                      {importResult.results.skipped}
                    </p>
                  </div>
                  <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4">
                    <p className="text-sm text-red-600 dark:text-red-400 font-medium">Failed</p>
                    <p className="text-2xl font-bold text-red-700 dark:text-red-300">
                      {importResult.results.failed}
                    </p>
                  </div>
                </div>

                {/* Success Message */}
                {importResult.success && importResult.results.successful > 0 && (
                  <div className="mb-4 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5" />
                      <div>
                        <p className="text-green-800 dark:text-green-200 font-medium">
                          Import completed successfully!
                        </p>
                        <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                          {importResult.message}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Errors */}
                {importResult.results.errors.length > 0 && (
                  <div className="mb-4">
                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Import Errors
                    </h3>
                    <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 max-h-60 overflow-y-auto">
                      <ul className="space-y-2">
                        {importResult.results.errors.map((error, index) => (
                          <li key={index} className="flex items-start gap-2 text-sm">
                            <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                            <span className="text-red-700 dark:text-red-300">
                              Row {error.row}: {error.error}
                              {error.email && ` (${error.email})`}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                {/* Imported Clients */}
                {importResult.results.importedClients.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Imported Clients
                      </h3>
                      <button
                        onClick={() => setShowImportedDetails(!showImportedDetails)}
                        className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {showImportedDetails ? 'Hide Details' : 'Show Details'}
                      </button>
                    </div>
                    
                    {showImportedDetails && (
                      <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 max-h-60 overflow-y-auto">
                        <div className="space-y-2">
                          {importResult.results.importedClients.map((client, index) => (
                            <div key={index} className="flex items-center justify-between text-sm">
                              <div>
                                <span className="font-medium text-gray-700 dark:text-gray-200">
                                  {client.name}
                                </span>
                                <span className="text-gray-500 dark:text-gray-400 ml-2">
                                  {client.email}
                                </span>
                              </div>
                              {client.password && (
                                <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-2 py-1 rounded">
                                  Password generated
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Download Credentials Button */}
                    {importResult.results.importedClients.some(c => c.password) && (
                      <button
                        onClick={downloadImportedCredentials}
                        className="mt-4 flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                      >
                        <Download className="h-4 w-4" />
                        Download Credentials
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Help Section */}
          <div className="lg:col-span-1 space-y-6">
            {/* Instructions */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                How to Import
              </h3>
              <ol className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
                <li className="flex gap-2">
                  <span className="font-medium text-blue-600">1.</span>
                  Prepare your Excel or CSV file with client data
                </li>
                <li className="flex gap-2">
                  <span className="font-medium text-blue-600">2.</span>
                  Ensure email addresses are unique and valid
                </li>
                <li className="flex gap-2">
                  <span className="font-medium text-blue-600">3.</span>
                  Select your file and configure import options
                </li>
                <li className="flex gap-2">
                  <span className="font-medium text-blue-600">4.</span>
                  Click "Start Import" to begin the process
                </li>
                <li className="flex gap-2">
                  <span className="font-medium text-blue-600">5.</span>
                  Review results and download credentials if needed
                </li>
              </ol>
            </div>

            {/* Supported Columns */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Supported Columns
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="text-red-500">*</span>
                  <span className="font-medium text-gray-700 dark:text-gray-300">Email</span>
                  <span className="text-gray-500 dark:text-gray-400">(Required)</span>
                </div>
                <div className="text-gray-600 dark:text-gray-400 space-y-1 ml-4">
                  <p>• First Name</p>
                  <p>• Last Name</p>
                  <p>• Phone</p>
                  <p>• Country</p>
                  <p>• Address</p>
                  <p>• City</p>
                  <p>• Postal Code</p>
                  <p>• Initial Balance</p>
                  <p>• Password</p>
                </div>
              </div>
              <button
                onClick={downloadTemplate}
                className="mt-4 flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline"
              >
                <Download className="h-4 w-4" />
                Download Template
              </button>
            </div>

            {/* Tips */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-200 dark:border-blue-800 p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                <div>
                  <h4 className="font-medium text-blue-900 dark:text-blue-200 mb-1">
                    Tips
                  </h4>
                  <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                    <li>• Column names are case-insensitive</li>
                    <li>• Common variations are automatically mapped</li>
                    <li>• Passwords are encrypted securely</li>
                    <li>• Maximum 10,000 rows per import</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}