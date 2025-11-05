import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useLanguage, LANGUAGES } from '../hooks/useLanguage';

interface LanguageSelectorProps {
  compact?: boolean;
  className?: string;
}

export default function LanguageSelector({ compact = false, className = '' }: LanguageSelectorProps) {
  const { language, setLanguage, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  
  const currentLanguage = LANGUAGES.find(lang => lang.code === language);

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 transition-colors ${
          compact ? 'text-sm' : ''
        }`}
      >
        <span className="text-white">{currentLanguage?.flag}</span>
        {!compact && (
          <span className="text-white font-medium">{currentLanguage?.name}</span>
        )}
        <ChevronDown className="w-4 h-4 text-slate-400" />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-48 bg-slate-800 rounded-xl shadow-xl border border-white/10 overflow-hidden z-50">
          <div className="p-2">
            <div className="text-xs text-slate-400 px-3 py-2 font-medium">
              {t('common.selectLanguage')}
            </div>
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => {
                  setLanguage(lang.code);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2 hover:bg-white/10 rounded-lg transition-colors text-left ${
                  language === lang.code ? 'bg-white/5' : ''
                }`}
              >
                <span className="text-lg">{lang.flag}</span>
                <span className="text-white font-medium">{lang.name}</span>
                {language === lang.code && (
                  <div className="ml-auto w-2 h-2 bg-blue-500 rounded-full"></div>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
