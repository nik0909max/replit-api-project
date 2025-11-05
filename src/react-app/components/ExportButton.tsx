import { Download, FileJson } from 'lucide-react';
import { useState } from 'react';
import { exportToCSV, exportToJSON } from '../utils/dataExport';

interface ExportButtonProps<T extends Record<string, unknown>> {
  data: T[];
  filename: string;
  headers?: { key: keyof T; label: string }[];
  className?: string;
}

export default function ExportButton<T extends Record<string, unknown>>({
  data,
  filename,
  headers,
  className = ''
}: ExportButtonProps<T>) {
  const [showMenu, setShowMenu] = useState(false);

  const handleExport = (format: 'csv' | 'json') => {
    if (format === 'csv') {
      exportToCSV(data, filename, headers);
    } else {
      exportToJSON(data, filename);
    }
    setShowMenu(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className={`flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium ${className}`}
      >
        <Download className="w-4 h-4" />
        Export
      </button>
      
      {showMenu && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setShowMenu(false)}
          />
          <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-20">
            <button
              onClick={() => handleExport('csv')}
              className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 flex items-center gap-2 rounded-t-lg"
            >
              <Download className="w-4 h-4" />
              Export as CSV
            </button>
            <button
              onClick={() => handleExport('json')}
              className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 flex items-center gap-2 rounded-b-lg"
            >
              <FileJson className="w-4 h-4" />
              Export as JSON
            </button>
          </div>
        </>
      )}
    </div>
  );
}
