interface LoadingSkeletonProps {
  variant?: 'text' | 'circle' | 'rectangular' | 'card' | 'table';
  width?: string;
  height?: string;
  count?: number;
  className?: string;
}

export default function LoadingSkeleton({
  variant = 'text',
  width = '100%',
  height,
  count = 1,
  className = ''
}: LoadingSkeletonProps) {
  const getHeight = () => {
    if (height) return height;
    switch (variant) {
      case 'text':
        return '1rem';
      case 'circle':
        return '3rem';
      case 'rectangular':
        return '8rem';
      case 'card':
        return '12rem';
      case 'table':
        return '3rem';
      default:
        return '1rem';
    }
  };

  const getClassName = () => {
    const base = 'animate-pulse bg-gray-200 dark:bg-gray-700';
    switch (variant) {
      case 'text':
        return `${base} rounded h-4`;
      case 'circle':
        return `${base} rounded-full`;
      case 'rectangular':
      case 'card':
      case 'table':
        return `${base} rounded-lg`;
      default:
        return `${base} rounded`;
    }
  };

  const skeletons = Array.from({ length: count }, (_, i) => (
    <div
      key={i}
      className={`${getClassName()} ${className}`}
      style={{ width, height: getHeight() }}
    />
  ));

  if (variant === 'card') {
    return (
      <div className="space-y-4">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="border rounded-lg p-4 space-y-3">
            <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-6 w-3/4 rounded" />
            <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-4 w-full rounded" />
            <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-4 w-5/6 rounded" />
            <div className="flex gap-2 mt-4">
              <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-8 w-20 rounded" />
              <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-8 w-20 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'table') {
    return (
      <div className="space-y-2">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} className="grid grid-cols-5 gap-4">
            <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-10 rounded" />
            <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-10 rounded" />
            <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-10 rounded" />
            <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-10 rounded" />
            <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-10 rounded" />
          </div>
        ))}
      </div>
    );
  }

  return <div className="space-y-2">{skeletons}</div>;
}
