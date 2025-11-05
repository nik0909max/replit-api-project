import { useState, useEffect, useRef } from 'react';
import { Filter, Clock, TrendingUp, X } from 'lucide-react';
import { useSearch, SearchFilters } from '../hooks/useSearch';
import { useLanguage } from '../hooks/useLanguage';
import SearchInput from './SearchInput';

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function GlobalSearch({ isOpen, onClose }: GlobalSearchProps) {
  const { t } = useLanguage();
  const { search, results, isLoading, recentSearches, clearRecentSearches } = useSearch();
  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({});
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  const handleSearch = (searchQuery: string) => {
    setQuery(searchQuery);
    if (searchQuery.trim()) {
      search(searchQuery, filters);
    }
  };

  const handleRecentSearch = (recentQuery: string) => {
    setQuery(recentQuery);
    search(recentQuery, filters);
  };

  const toggleFilter = (type: string) => {
    setFilters(prev => {
      const types = prev.types || [];
      const newTypes = types.includes(type) 
        ? types.filter(t => t !== type)
        : [...types, type];
      
      const newFilters = { ...prev, types: newTypes };
      
      // Re-search with new filters if there's a query
      if (query.trim()) {
        search(query, newFilters);
      }
      
      return newFilters;
    });
  };

  const clearFilters = () => {
    setFilters({});
    if (query.trim()) {
      search(query, {});
    }
  };

  const getResultIcon = (type: string) => {
    switch (type) {
      case 'stock':
        return <TrendingUp className="w-4 h-4 text-green-400" />;
      case 'crypto':
        return <div className="w-4 h-4 bg-orange-400 rounded-full flex items-center justify-center text-xs font-bold text-white">₿</div>;
      case 'forex':
        return <div className="w-4 h-4 bg-blue-400 rounded flex items-center justify-center text-xs font-bold text-white">$</div>;
      case 'commodity':
        return <div className="w-4 h-4 bg-yellow-400 rounded flex items-center justify-center text-xs font-bold text-white">⚡</div>;
      case 'company':
        return <div className="w-4 h-4 bg-purple-400 rounded flex items-center justify-center text-xs font-bold text-white">🏢</div>;
      case 'page':
        return <div className="w-4 h-4 bg-teal-400 rounded flex items-center justify-center text-xs font-bold text-white">📄</div>;
      default:
        return <div className="w-4 h-4 bg-gray-400 rounded"></div>;
    }
  };

  const formatPrice = (price: number | undefined, symbol?: string) => {
    if (!price) return '';
    
    if (symbol && symbol.includes('JPY')) {
      return price.toFixed(2);
    }
    
    if (price < 1) {
      return price.toFixed(4);
    } else if (price < 100) {
      return price.toFixed(2);
    } else {
      return price.toLocaleString(undefined, { maximumFractionDigits: 2 });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/50 backdrop-blur-sm">
      <div 
        ref={modalRef}
        className="w-full max-w-3xl mx-4 bg-slate-900/95 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center gap-4 p-6 border-b border-white/10">
          <div className="flex-1">
            <SearchInput
              placeholder={t('search.globalPlaceholder') || 'Search stocks, crypto, companies, pages...'}
              value={query}
              onChange={handleSearch}
              showDropdown={false}
              size="lg"
            />
          </div>
          
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              showFilters ? 'bg-blue-500 text-white' : 'bg-white/10 text-slate-300 hover:bg-white/20'
            }`}
          >
            <Filter className="w-4 h-4" />
            {t('common.filters')}
          </button>
          
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="p-6 border-b border-white/10 bg-slate-800/50">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-white">{t('common.filters')}</h3>
              <button
                onClick={clearFilters}
                className="text-xs text-blue-400 hover:text-blue-300"
              >
                {t('common.clearAll')}
              </button>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'stock', label: 'Stocks', color: 'green' },
                { key: 'crypto', label: 'Crypto', color: 'orange' },
                { key: 'forex', label: 'Forex', color: 'blue' },
                { key: 'commodity', label: 'Commodities', color: 'yellow' },
                { key: 'company', label: 'Companies', color: 'purple' },
                { key: 'page', label: 'Pages', color: 'teal' }
              ].map(type => (
                <button
                  key={type.key}
                  onClick={() => toggleFilter(type.key)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    filters.types?.includes(type.key)
                      ? `bg-${type.color}-500 text-white`
                      : 'bg-white/10 text-slate-300 hover:bg-white/20'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Content */}
        <div className="max-h-96 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center p-12">
              <div className="flex items-center gap-3 text-slate-400">
                <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
                {t('common.searching')}...
              </div>
            </div>
          ) : results.length > 0 ? (
            <div>
              <div className="p-4 border-b border-white/5">
                <div className="text-sm text-slate-400">
                  {results.length} {t('common.results')} {query && `for "${query}"`}
                </div>
              </div>
              {results.map((result) => (
                <button
                  key={`${result.type}-${result.id}`}
                  onClick={() => {
                    if (result.path) {
                      window.location.href = result.path;
                      onClose();
                    }
                  }}
                  className="w-full flex items-center gap-4 p-4 hover:bg-white/5 transition-colors text-left border-b border-white/5 last:border-b-0"
                >
                  <div className="flex-shrink-0">
                    {getResultIcon(result.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-white font-medium">{result.title}</div>
                    {result.subtitle && (
                      <div className="text-slate-400 text-sm">{result.subtitle}</div>
                    )}
                  </div>
                  {result.price && (
                    <div className="flex-shrink-0 text-right">
                      <div className="text-white font-medium">
                        ${formatPrice(result.price, result.symbol)}
                      </div>
                      {result.changePercent && (
                        <div className={`text-sm ${
                          result.changePercent >= 0 ? 'text-green-400' : 'text-red-400'
                        }`}>
                          {result.changePercent >= 0 ? '+' : ''}{result.changePercent.toFixed(2)}%
                        </div>
                      )}
                    </div>
                  )}
                  <div className="flex-shrink-0">
                    <span className="text-xs text-slate-500 bg-slate-700/50 px-2 py-1 rounded capitalize">
                      {result.type}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          ) : query ? (
            <div className="p-12 text-center">
              <div className="text-slate-400 mb-4">{t('common.noResults')} "{query}"</div>
              <div className="text-sm text-slate-500">
                {t('search.noResultsHint')}
              </div>
            </div>
          ) : (
            <div className="p-6">
              {recentSearches.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      {t('search.recentSearches')}
                    </h3>
                    <button
                      onClick={clearRecentSearches}
                      className="text-xs text-blue-400 hover:text-blue-300"
                    >
                      {t('common.clear')}
                    </button>
                  </div>
                  <div className="space-y-2">
                    {recentSearches.slice(0, 5).map((recentQuery, index) => (
                      <button
                        key={index}
                        onClick={() => handleRecentSearch(recentQuery)}
                        className="w-full text-left px-3 py-2 text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                      >
                        {recentQuery}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-white mb-3">{t('search.quickAccess')}</h3>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'Portfolio', path: '/portfolio', icon: '📊' },
                    { label: 'Markets', path: '/markets', icon: '📈' },
                    { label: 'Trading', path: '/trading', icon: '💹' },
                    { label: 'Research', path: '/research', icon: '🔍' }
                  ].map(item => (
                    <button
                      key={item.path}
                      onClick={() => {
                        window.location.href = item.path;
                        onClose();
                      }}
                      className="flex items-center gap-2 p-3 text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors text-left"
                    >
                      <span>{item.icon}</span>
                      <span className="text-sm">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
