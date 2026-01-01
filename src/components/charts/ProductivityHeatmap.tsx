/**
 * Productivity Heatmap
 *
 * Displays task completion patterns by hour of day and day of week
 */

import { useMemo } from 'react';
import { HeatmapData } from '../../services/AnalyticsService';
import { useTranslation } from '../../i18n';

interface ProductivityHeatmapProps {
  data: HeatmapData[];
}

const ProductivityHeatmap: React.FC<ProductivityHeatmapProps> = ({ data }) => {
  const { language } = useTranslation();

  const dayLabels = useMemo(
    () =>
      language === 'zh'
        ? ['日', '一', '二', '三', '四', '五', '六']
        : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    [language]
  );

  // Calculate max count for color scaling
  const maxCount = useMemo(() => Math.max(...data.map((d) => d.count), 1), [data]);

  // Get color intensity based on count
  const getColorIntensity = (count: number): string => {
    if (count === 0) return 'bg-surface-secondary';
    const intensity = Math.ceil((count / maxCount) * 5);
    switch (intensity) {
      case 1:
        return 'bg-accent-primary/20';
      case 2:
        return 'bg-accent-primary/40';
      case 3:
        return 'bg-accent-primary/60';
      case 4:
        return 'bg-accent-primary/80';
      case 5:
        return 'bg-accent-primary';
      default:
        return 'bg-surface-secondary';
    }
  };

  // Format hour label (only show selected hours to avoid crowding)
  const shouldShowHourLabel = (hour: number): boolean => {
    return hour % 3 === 0;
  };

  const formatHourLabel = (hour: number): string => {
    if (hour === 0) return '12a';
    if (hour === 12) return '12p';
    return hour < 12 ? `${hour}a` : `${hour - 12}p`;
  };

  // Group data by day and hour
  const heatmapGrid = useMemo(() => {
    const grid: number[][] = Array(7)
      .fill(0)
      .map(() => Array(24).fill(0));

    data.forEach((item) => {
      grid[item.day][item.hour] = item.count;
    });

    return grid;
  }, [data]);

  const cellSize = 16;
  const cellGap = 2;

  return (
    <div className='w-full overflow-x-auto'>
      <div className='inline-block min-w-full'>
        {/* Hour labels */}
        <div className='flex mb-2 ml-10'>
          {Array.from({ length: 24 }, (_, hour) => (
            <div
              key={hour}
              className='flex items-center justify-center text-xs text-text-tertiary'
              style={{
                width: cellSize,
                marginRight: cellGap,
              }}
            >
              {shouldShowHourLabel(hour) ? formatHourLabel(hour) : ''}
            </div>
          ))}
        </div>

        {/* Heatmap grid */}
        {heatmapGrid.map((dayData, dayIndex) => (
          <div key={dayIndex} className='flex items-center mb-0.5'>
            {/* Day label */}
            <div className='w-8 text-xs text-text-tertiary text-right mr-2'>{dayLabels[dayIndex]}</div>

            {/* Hour cells */}
            <div className='flex'>
              {dayData.map((count, hourIndex) => (
                <div
                  key={hourIndex}
                  className={`rounded transition-colors hover:ring-2 hover:ring-accent-primary cursor-pointer ${getColorIntensity(
                    count
                  )}`}
                  style={{
                    width: cellSize,
                    height: cellSize,
                    marginRight: cellGap,
                  }}
                  title={`${dayLabels[dayIndex]} ${formatHourLabel(
                    hourIndex
                  )}: ${count} ${language === 'zh' ? '个任务完成' : 'tasks completed'}`}
                />
              ))}
            </div>
          </div>
        ))}

        {/* Legend */}
        <div className='flex items-center justify-center gap-2 mt-4 text-xs text-text-tertiary'>
          <span>{language === 'zh' ? '少' : 'Less'}</span>
          <div className='flex gap-1'>
            <div className='w-4 h-4 rounded bg-surface-secondary' />
            <div className='w-4 h-4 rounded bg-accent-primary/20' />
            <div className='w-4 h-4 rounded bg-accent-primary/40' />
            <div className='w-4 h-4 rounded bg-accent-primary/60' />
            <div className='w-4 h-4 rounded bg-accent-primary/80' />
            <div className='w-4 h-4 rounded bg-accent-primary' />
          </div>
          <span>{language === 'zh' ? '多' : 'More'}</span>
        </div>
      </div>
    </div>
  );
};

export default ProductivityHeatmap;
