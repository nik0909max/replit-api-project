import React, { useState, useEffect, useRef } from 'react';
import { Search, X, TrendingUp, Building, DollarSign, Users } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';

interface SearchResult {
  id: string;
  title: string;
  subtitle?: string;
  type: 'stock' | 'crypto' | 'forex' | 'commodity' | 'company' | 'client' | 'page';
  path?: string;
  data?: unknown;
}

interface SearchInputProps {
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  onSelect?: (result: SearchResult) => void;
  className?: string;
  showDropdown?: boolean;
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export default function SearchInput({
  placeholder,
  value: controlledValue,
  onChange,
  onSelect,
  className = '',
  showDropdown = true,
  fullWidth = true,
  size = 'md'
}: SearchInputProps) {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState(controlledValue || '');
  const [isOpen, setIsOpen] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Size configurations
  const sizeClasses = {
    sm: 'py-1.5 pl-8 pr-3 text-sm',
    md: 'py-2 pl-10 pr-4 text-sm',
    lg: 'py-3 pl-12 pr-5 text-base'
  };

  const iconSizes = {
    sm: 'w-3 h-3 left-2.5',
    md: 'w-4 h-4 left-3',
    lg: 'w-5 h-5 left-4'
  };

  useEffect(() => {
    if (controlledValue !== undefined) {
      setSearchTerm(controlledValue);
    }
  }, [controlledValue]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    onChange?.(value);

    if (value.trim() && showDropdown) {
      setIsOpen(true);
      performSearch(value);
    } else {
      setIsOpen(false);
      setResults([]);
    }
  };

  const performSearch = async (query: string) => {
    if (!query.trim()) return;

    setIsLoading(true);
    try {
      // Simulate API call with mock data
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const mockResults: SearchResult[] = [
        // Stock results
        {
          id: 'AAPL',
          title: 'Apple Inc.',
          subtitle: 'AAPL • $175.43 (+2.1%)',
          type: 'stock',
          path: '/stocks/AAPL'
        },
        {
          id: 'TSLA',
          title: 'Tesla Inc.',
          subtitle: 'TSLA • $245.67 (-1.2%)',
          type: 'stock',
          path: '/stocks/TSLA'
        },
        // Crypto results
        {
          id: 'BTC',
          title: 'Bitcoin',
          subtitle: 'BTC • $43,256 (+3.4%)',
          type: 'crypto',
          path: '/crypto/BTC'
        },
        {
          id: 'ETH',
          title: 'Ethereum',
          subtitle: 'ETH • $2,634 (+2.8%)',
          type: 'crypto',
          path: '/crypto/ETH'
        },
        // Company results
        {
          id: 'microsoft',
          title: 'Microsoft Corporation',
          subtitle: 'Technology • NASDAQ',
          type: 'company',
          path: '/companies/microsoft'
        },
        // Page results
        {
          id: 'portfolio',
          title: 'Portfolio Management',
          subtitle: 'View and manage your investments',
          type: 'page',
          path: '/portfolio'
        }
      ];

      // Filter results based on query
      const filteredResults = mockResults.filter(result =>
        result.title.toLowerCase().includes(query.toLowerCase()) ||
        result.subtitle?.toLowerCase().includes(query.toLowerCase())
      );

      setResults(filteredResults);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResultSelect = (result: SearchResult) => {
    setSearchTerm(result.title);
    setIsOpen(false);
    onSelect?.(result);
    
    if (result.path) {
      window.location.href = result.path;
    }
  };

  const clearSearch = () => {
    setSearchTerm('');
    setResults([]);
    setIsOpen(false);
    onChange?.('');
    inputRef.current?.focus();
  };

  const getResultIcon = (type: string) => {
    switch (type) {
      case 'stock':
      case 'crypto':
        return <TrendingUp className="w-4 h-4 text-green-400" />;
      case 'company':
        return <Building className="w-4 h-4 text-blue-400" />;
      case 'client':
        return <Users className="w-4 h-4 text-purple-400" />;
      default:
        return <DollarSign className="w-4 h-4 text-teal-400" />;
    }
  };

  const getResultTypeLabel = (type: string) => {
    switch (type) {
      case 'stock': return t('common.stock');
      case 'crypto': return t('common.crypto');
      case 'forex': return t('common.forex');
      case 'commodity': return t('common.commodity');
      case 'company': return t('common.company');
      case 'client': return t('common.client');
      case 'page': return t('common.page');
      default: return type;
    }
  };

  return (
    <div ref={searchRef} className={`relative ${fullWidth ? 'w-full' : 'w-auto'} ${className}`}>
      <div className="relative">
        <Search className={`absolute top-1/2 transform -translate-y-1/2 text-slate-400 ${iconSizes[size]}`} />
        <input
          ref={inputRef}
          type="text"
          placeholder={placeholder || t('common.search')}
          value={searchTerm}
          onChange={handleInputChange}
          onFocus={() => searchTerm && showDropdown && setIsOpen(true)}
          className={`
            ${fullWidth ? 'w-full' : ''} 
            ${sizeClasses[size]}
            bg-black/25 border border-white/10 rounded-lg text-white placeholder-slate-400 
            focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent
            transition-all duration-200 hover:bg-black/30 hover:border-white/20
            backdrop-blur-sm
          `}
        />
        {searchTerm && (
          <button
            onClick={clearSearch}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Search Results Dropdown */}
      {isOpen && showDropdown && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-slate-800/95 backdrop-blur-xl rounded-xl border border-white/10 shadow-2xl shadow-black/50 z-50 overflow-hidden">
          {isLoading ? (
            <div className="p-4 text-center">
              <div className="inline-flex items-center gap-2 text-slate-400">
                <div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
                {t('common.searching')}...
              </div>
            </div>
          ) : results.length > 0 ? (
            <div className="max-h-80 overflow-y-auto">
              <div className="p-2 border-b border-white/5">
                <div className="text-xs text-slate-400 uppercase tracking-wider px-2">
                  {results.length} {t('common.results')}
                </div>
              </div>
              {results.map((result) => (
                <button
                  key={result.id}
                  onClick={() => handleResultSelect(result)}
                  className="w-full flex items-center gap-3 p-3 hover:bg-white/5 transition-colors text-left border-b border-white/5 last:border-b-0"
                >
                  <div className="flex-shrink-0">
                    {getResultIcon(result.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-white font-medium truncate">{result.title}</div>
                    {result.subtitle && (
                      <div className="text-slate-400 text-sm truncate">{result.subtitle}</div>
                    )}
                  </div>
                  <div className="flex-shrink-0">
                    <span className="text-xs text-slate-500 bg-slate-700/50 px-2 py-1 rounded capitalize">
                      {getResultTypeLabel(result.type)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          ) : searchTerm ? (
            <div className="p-4 text-center text-slate-400">
              {t('common.noResults')} "{searchTerm}"
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
