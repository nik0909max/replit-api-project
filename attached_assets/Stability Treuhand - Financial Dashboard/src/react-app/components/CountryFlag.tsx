import { useMemo } from 'react';

interface CountryFlagProps {
  countryCode?: string;
  countryName?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function CountryFlag({ countryCode, countryName, className = '', size = 'md' }: CountryFlagProps) {
  const flagEmoji = useMemo(() => {
    if (!countryCode && !countryName) return '🌍';
    
    // Convert country name to country code if needed
    let code = countryCode;
    if (!code && countryName) {
      const countryMap: { [key: string]: string } = {
        'United States': 'US',
        'USA': 'US',
        'America': 'US',
        'Germany': 'DE',
        'Deutschland': 'DE',
        'Switzerland': 'CH',
        'Schweiz': 'CH',
        'Austria': 'AT',
        'Österreich': 'AT',
        'France': 'FR',
        'Frankreich': 'FR',
        'Italy': 'IT',
        'Italien': 'IT',
        'Spain': 'ES',
        'Spanien': 'ES',
        'Netherlands': 'NL',
        'Holland': 'NL',
        'Belgium': 'BE',
        'Belgien': 'BE',
        'Luxembourg': 'LU',
        'Luxemburg': 'LU',
        'United Kingdom': 'GB',
        'UK': 'GB',
        'England': 'GB',
        'Canada': 'CA',
        'Kanada': 'CA',
        'Australia': 'AU',
        'Australien': 'AU',
        'Japan': 'JP',
        'China': 'CN',
        'Russia': 'RU',
        'Russland': 'RU',
        'Brazil': 'BR',
        'Brasilien': 'BR',
        'India': 'IN',
        'Indien': 'IN',
        'Mexico': 'MX',
        'Mexiko': 'MX',
        'South Korea': 'KR',
        'Singapore': 'SG',
        'Hong Kong': 'HK',
        'Poland': 'PL',
        'Polen': 'PL',
        'Czech Republic': 'CZ',
        'Tschechien': 'CZ',
        'Hungary': 'HU',
        'Ungarn': 'HU',
        'Sweden': 'SE',
        'Schweden': 'SE',
        'Norway': 'NO',
        'Norwegen': 'NO',
        'Denmark': 'DK',
        'Dänemark': 'DK',
        'Finland': 'FI',
        'Finnland': 'FI',
        'Ireland': 'IE',
        'Irland': 'IE',
        'Portugal': 'PT',
        'Greece': 'GR',
        'Griechenland': 'GR',
        'Turkey': 'TR',
        'Türkei': 'TR',
        'Israel': 'IL',
        'South Africa': 'ZA',
        'Südafrika': 'ZA',
        'New Zealand': 'NZ',
        'Neuseeland': 'NZ',
        'Argentina': 'AR',
        'Argentinien': 'AR',
        'Chile': 'CL',
        'Colombia': 'CO',
        'Kolumbien': 'CO',
        'Peru': 'PE',
        'Ecuador': 'EC',
        'Venezuela': 'VE',
        'Uruguay': 'UY',
        'Paraguay': 'PY',
        'Bolivia': 'BO',
        'Bolivien': 'BO'
      };
      
      code = countryMap[countryName] || countryName.toUpperCase().slice(0, 2);
    }
    
    if (!code) return '🌍';
    
    // Convert country code to flag emoji
    const codePoints = code
      .toUpperCase()
      .split('')
      .map(char => 127397 + char.charCodeAt(0));
    
    try {
      return String.fromCodePoint(...codePoints);
    } catch {
      return '🌍';
    }
  }, [countryCode, countryName]);

  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  };

  return (
    <span className={`${sizeClasses[size]} ${className}`} title={countryName || countryCode}>
      {flagEmoji}
    </span>
  );
}

// Country utility functions
export const getCountryFromCode = (code: string): string => {
  const codeMap: { [key: string]: string } = {
    'US': 'United States',
    'DE': 'Germany',
    'CH': 'Switzerland',
    'AT': 'Austria',
    'FR': 'France',
    'IT': 'Italy',
    'ES': 'Spain',
    'NL': 'Netherlands',
    'BE': 'Belgium',
    'LU': 'Luxembourg',
    'GB': 'United Kingdom',
    'CA': 'Canada',
    'AU': 'Australia',
    'JP': 'Japan',
    'CN': 'China',
    'RU': 'Russia',
    'BR': 'Brazil',
    'IN': 'India',
    'MX': 'Mexico',
    'KR': 'South Korea',
    'SG': 'Singapore',
    'HK': 'Hong Kong',
    'PL': 'Poland',
    'CZ': 'Czech Republic',
    'HU': 'Hungary',
    'SE': 'Sweden',
    'NO': 'Norway',
    'DK': 'Denmark',
    'FI': 'Finland',
    'IE': 'Ireland',
    'PT': 'Portugal',
    'GR': 'Greece',
    'TR': 'Turkey',
    'IL': 'Israel',
    'ZA': 'South Africa',
    'NZ': 'New Zealand',
    'AR': 'Argentina',
    'CL': 'Chile',
    'CO': 'Colombia',
    'PE': 'Peru',
    'EC': 'Ecuador',
    'VE': 'Venezuela',
    'UY': 'Uruguay',
    'PY': 'Paraguay',
    'BO': 'Bolivia'
  };
  
  return codeMap[code.toUpperCase()] || code;
};

export const getCodeFromCountry = (country: string): string => {
  const countryMap: { [key: string]: string } = {
    'United States': 'US',
    'USA': 'US',
    'America': 'US',
    'Germany': 'DE',
    'Deutschland': 'DE',
    'Switzerland': 'CH',
    'Schweiz': 'CH',
    'Austria': 'AT',
    'Österreich': 'AT',
    'France': 'FR',
    'Frankreich': 'FR',
    'Italy': 'IT',
    'Italien': 'IT',
    'Spain': 'ES',
    'Spanien': 'ES',
    'Netherlands': 'NL',
    'Holland': 'NL',
    'Belgium': 'BE',
    'Belgien': 'BE',
    'Luxembourg': 'LU',
    'Luxemburg': 'LU',
    'United Kingdom': 'GB',
    'UK': 'GB',
    'England': 'GB',
    'Canada': 'CA',
    'Kanada': 'CA',
    'Australia': 'AU',
    'Australien': 'AU',
    'Japan': 'JP',
    'China': 'CN',
    'Russia': 'RU',
    'Russland': 'RU',
    'Brazil': 'BR',
    'Brasilien': 'BR',
    'India': 'IN',
    'Indien': 'IN',
    'Mexico': 'MX',
    'Mexiko': 'MX',
    'South Korea': 'KR',
    'Singapore': 'SG',
    'Hong Kong': 'HK',
    'Poland': 'PL',
    'Polen': 'PL',
    'Czech Republic': 'CZ',
    'Tschechien': 'CZ',
    'Hungary': 'HU',
    'Ungarn': 'HU',
    'Sweden': 'SE',
    'Schweden': 'SE',
    'Norway': 'NO',
    'Norwegen': 'NO',
    'Denmark': 'DK',
    'Dänemark': 'DK',
    'Finland': 'FI',
    'Finnland': 'FI',
    'Ireland': 'IE',
    'Irland': 'IE',
    'Portugal': 'PT',
    'Greece': 'GR',
    'Griechenland': 'GR',
    'Turkey': 'TR',
    'Türkei': 'TR',
    'Israel': 'IL',
    'South Africa': 'ZA',
    'Südafrika': 'ZA',
    'New Zealand': 'NZ',
    'Neuseeland': 'NZ',
    'Argentina': 'AR',
    'Argentinien': 'AR',
    'Chile': 'CL',
    'Colombia': 'CO',
    'Kolumbien': 'CO',
    'Peru': 'PE',
    'Ecuador': 'EC',
    'Venezuela': 'VE',
    'Uruguay': 'UY',
    'Paraguay': 'PY',
    'Bolivia': 'BO',
    'Bolivien': 'BO'
  };
  
  return countryMap[country] || country.toUpperCase().slice(0, 2);
};
