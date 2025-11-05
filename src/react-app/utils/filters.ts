export interface FilterConfig<T> {
  searchTerm?: string;
  searchFields?: (keyof T)[];
  statusFilter?: string;
  dateRange?: {
    start?: string;
    end?: string;
    field: keyof T;
  };
  customFilters?: {
    field: keyof T;
    value: string | number | boolean;
    operator?: 'equals' | 'contains' | 'greater' | 'less' | 'greaterOrEqual' | 'lessOrEqual';
  }[];
}

export function filterData<T extends Record<string, unknown>>(
  data: T[],
  config: FilterConfig<T>
): T[] {
  let filtered = [...data];

  if (config.searchTerm && config.searchFields) {
    const searchLower = config.searchTerm.toLowerCase();
    filtered = filtered.filter(item =>
      config.searchFields!.some(field => {
        const value = item[field];
        if (value === null || value === undefined) return false;
        return String(value).toLowerCase().includes(searchLower);
      })
    );
  }

  if (config.statusFilter && config.statusFilter !== 'all') {
    filtered = filtered.filter(item => {
      const status = item.status || item.account_status || item.overall_status;
      return status === config.statusFilter;
    });
  }

  if (config.dateRange) {
    const { start, end, field } = config.dateRange;
    filtered = filtered.filter(item => {
      const dateValue = item[field];
      if (!dateValue) return true;
      
      const itemDate = new Date(dateValue as string);
      if (start && itemDate < new Date(start)) return false;
      if (end && itemDate > new Date(end)) return false;
      return true;
    });
  }

  if (config.customFilters) {
    config.customFilters.forEach(filter => {
      filtered = filtered.filter(item => {
        const itemValue = item[filter.field];
        const filterValue = filter.value;
        const operator = filter.operator || 'equals';

        switch (operator) {
          case 'equals':
            return itemValue === filterValue;
          case 'contains':
            return String(itemValue).toLowerCase().includes(String(filterValue).toLowerCase());
          case 'greater':
            return Number(itemValue) > Number(filterValue);
          case 'less':
            return Number(itemValue) < Number(filterValue);
          case 'greaterOrEqual':
            return Number(itemValue) >= Number(filterValue);
          case 'lessOrEqual':
            return Number(itemValue) <= Number(filterValue);
          default:
            return true;
        }
      });
    });
  }

  return filtered;
}

export function sortData<T extends Record<string, unknown>>(
  data: T[],
  sortKey: keyof T,
  sortDirection: 'asc' | 'desc'
): T[] {
  return [...data].sort((a, b) => {
    const aValue = a[sortKey];
    const bValue = b[sortKey];

    if (aValue === null || aValue === undefined) return 1;
    if (bValue === null || bValue === undefined) return -1;

    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return sortDirection === 'asc'
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
    }

    return 0;
  });
}
