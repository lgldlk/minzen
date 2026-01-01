import { useMemo } from 'react';

interface CharacterCounterProps {
  currentLength: number;
  maxLength: number;
  warningThreshold?: number; // Show warning when this threshold is exceeded (default 80% of maxLength)
  className?: string;
}

const CharacterCounter = ({ currentLength, maxLength, warningThreshold, className = '' }: CharacterCounterProps) => {
  const threshold = warningThreshold ?? Math.floor(maxLength * 0.8);

  const status = useMemo(() => {
    if (currentLength > maxLength) return 'error';
    if (currentLength > threshold) return 'warning';
    return 'normal';
  }, [currentLength, maxLength, threshold]);

  const statusColors = {
    normal: 'text-stone-400 dark:text-stone-500',
    warning: 'text-nobel-gold dark:text-nobel-gold-light',
    error: 'text-alert-red dark:text-alert-red',
  };

  const percentage = Math.min((currentLength / maxLength) * 100, 100);

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* Progress bar */}
      <div className='flex-1 h-1 bg-stone-200 dark:bg-stone-700 rounded-full overflow-hidden'>
        <div
          className={`h-full transition-all duration-300 ${
            status === 'error' ? 'bg-alert-red' : status === 'warning' ? 'bg-nobel-gold' : 'bg-success-green'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Text counter */}
      <span className={`text-xs font-mono tabular-nums ${statusColors[status]}`}>
        {currentLength} / {maxLength}
      </span>

      {/* Warning icon when exceeded */}
      {currentLength > maxLength && (
        <span className='text-xs text-alert-red' title='Character limit exceeded'>
          ⚠️
        </span>
      )}
    </div>
  );
};

export default CharacterCounter;
