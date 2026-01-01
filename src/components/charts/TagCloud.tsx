/**
 * Tag Cloud Chart
 *
 * Displays most frequently used tags with size based on usage count
 */

import { useMemo } from 'react';
import { TagStats } from '../../services/AnalyticsService';
import { useTranslation } from '../../i18n';

interface TagCloudProps {
  data: TagStats[];
  maxTags?: number;
}

const TagCloud: React.FC<TagCloudProps> = ({ data, maxTags = 20 }) => {
  const { language } = useTranslation();

  // Get top tags by count
  const topTags = useMemo(() => data.slice(0, maxTags), [data, maxTags]);

  // Calculate font size based on count
  const getFontSize = (count: number, maxCount: number, minCount: number): number => {
    if (maxCount === minCount) return 16;
    const normalized = (count - minCount) / (maxCount - minCount);
    return 12 + normalized * 24; // Range from 12px to 36px
  };

  // Get color based on completion rate
  const getColor = (completionRate: number): string => {
    if (completionRate >= 80) return 'text-green-500';
    if (completionRate >= 50) return 'text-accent-primary';
    if (completionRate >= 30) return 'text-yellow-500';
    return 'text-text-tertiary';
  };

  const maxCount = useMemo(() => Math.max(...topTags.map((t) => t.count), 1), [topTags]);

  const minCount = useMemo(() => Math.min(...topTags.map((t) => t.count), 1), [topTags]);

  if (topTags.length === 0) {
    return (
      <div className='flex items-center justify-center h-64 text-text-tertiary'>
        {language === 'zh' ? '暂无标签数据' : 'No tag data'}
      </div>
    );
  }

  return (
    <div className='relative'>
      {/* Tag cloud */}
      <div className='flex flex-wrap items-center justify-center gap-4 p-6'>
        {topTags.map((tag, index) => {
          const fontSize = getFontSize(tag.count, maxCount, minCount);
          const color = getColor(tag.completionRate);

          return (
            <div
              key={index}
              className={`transition-all hover:scale-110 cursor-pointer ${color}`}
              style={{ fontSize: `${fontSize}px` }}
              title={`${tag.tag}: ${tag.completed}/${tag.count} (${tag.completionRate.toFixed(0)}%)`}
            >
              #{tag.tag}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className='flex items-center justify-center gap-6 mt-4 text-xs text-text-tertiary'>
        <div className='flex items-center gap-2'>
          <div className='w-3 h-3 rounded-full bg-green-500' />
          <span>{language === 'zh' ? '高完成率 (≥80%)' : 'High completion (≥80%)'}</span>
        </div>
        <div className='flex items-center gap-2'>
          <div className='w-3 h-3 rounded-full bg-accent-primary' />
          <span>{language === 'zh' ? '中等 (50-79%)' : 'Medium (50-79%)'}</span>
        </div>
        <div className='flex items-center gap-2'>
          <div className='w-3 h-3 rounded-full bg-yellow-500' />
          <span>{language === 'zh' ? '较低 (30-49%)' : 'Low (30-49%)'}</span>
        </div>
        <div className='flex items-center gap-2'>
          <div className='w-3 h-3 rounded-full bg-text-tertiary' />
          <span>{language === 'zh' ? '很低 (<30%)' : 'Very low (<30%)'}</span>
        </div>
      </div>

      {/* Top tags list */}
      <div className='mt-6 grid grid-cols-2 gap-2'>
        {topTags.slice(0, 6).map((tag, index) => (
          <div key={index} className='flex items-center justify-between p-2 rounded-lg bg-surface-secondary/50'>
            <span className='text-sm font-medium text-text-primary'>#{tag.tag}</span>
            <div className='flex items-center gap-2 text-xs text-text-tertiary'>
              <span>
                {tag.completed}/{tag.count}
              </span>
              <span className={getColor(tag.completionRate)}>{tag.completionRate.toFixed(0)}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TagCloud;
