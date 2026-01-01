/**
 * Completion Trend Chart
 *
 * Displays task completion rate over time with a line chart
 */

import { useMemo } from 'react';
import { format, parseISO } from 'date-fns';
import { zhCN, enUS } from 'date-fns/locale';
import { TrendData } from '../../services/AnalyticsService';
import { useTranslation } from '../../i18n';

interface CompletionTrendProps {
  data: TrendData[];
  period: 'week' | 'month' | 'year';
}

const CompletionTrend: React.FC<CompletionTrendProps> = ({ data, period }) => {
  const { language } = useTranslation();
  const dateLocale = language === 'zh' ? zhCN : enUS;

  // Calculate dimensions and scales
  const maxCompleted = useMemo(() => Math.max(...data.map((d) => d.completed), 5), [data]);

  const chartWidth = 600;
  const chartHeight = 200;
  const padding = { top: 20, right: 20, bottom: 40, left: 40 };

  const xScale = (index: number) => {
    const innerWidth = chartWidth - padding.left - padding.right;
    return padding.left + (index / (data.length - 1 || 1)) * innerWidth;
  };

  const yScale = (value: number) => {
    const innerHeight = chartHeight - padding.top - padding.bottom;
    return chartHeight - padding.bottom - (value / maxCompleted) * innerHeight;
  };

  // Generate path for completed tasks line
  const completedPath = useMemo(() => {
    if (data.length === 0) return '';

    const points = data.map((d, i) => {
      const x = xScale(i);
      const y = yScale(d.completed);
      return i === 0 ? `M ${x},${y}` : `L ${x},${y}`;
    });

    return points.join(' ');
    // xScale and yScale are intentionally omitted - they're stable functions
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  // Generate path for created tasks line
  const createdPath = useMemo(() => {
    if (data.length === 0) return '';

    const points = data.map((d, i) => {
      const x = xScale(i);
      const y = yScale(d.created);
      return i === 0 ? `M ${x},${y}` : `L ${x},${y}`;
    });

    return points.join(' ');
    // xScale and yScale are intentionally omitted - they're stable functions
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  // Format date labels based on period
  const formatDateLabel = (dateStr: string) => {
    const date = parseISO(dateStr);
    if (period === 'week') {
      return format(date, 'EEE', { locale: dateLocale });
    } else if (period === 'month') {
      return format(date, 'd', { locale: dateLocale });
    } else {
      return format(date, 'MMM', { locale: dateLocale });
    }
  };

  // Show only a subset of labels to avoid crowding
  const labelIndices = useMemo(() => {
    if (period === 'week') return data.map((_, i) => i);
    if (period === 'month') return data.map((_, i) => i).filter((i) => i % 5 === 0);
    return data.map((_, i) => i).filter((i) => i % 30 === 0);
  }, [data, period]);

  return (
    <div className='relative w-full'>
      <svg width='100%' height={chartHeight} viewBox={`0 0 ${chartWidth} ${chartHeight}`} className='overflow-visible'>
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = yScale(maxCompleted * ratio);
          return (
            <g key={ratio}>
              <line
                x1={padding.left}
                y1={y}
                x2={chartWidth - padding.right}
                y2={y}
                stroke='currentColor'
                strokeOpacity={0.1}
                strokeDasharray='4 4'
              />
              <text
                x={padding.left - 10}
                y={y}
                textAnchor='end'
                dominantBaseline='middle'
                className='text-xs fill-text-tertiary'
              >
                {Math.round(maxCompleted * ratio)}
              </text>
            </g>
          );
        })}

        {/* X-axis labels */}
        {labelIndices.map((i) => {
          const x = xScale(i);
          return (
            <text
              key={i}
              x={x}
              y={chartHeight - padding.bottom + 20}
              textAnchor='middle'
              className='text-xs fill-text-tertiary'
            >
              {formatDateLabel(data[i].date)}
            </text>
          );
        })}

        {/* Created tasks line */}
        <path
          d={createdPath}
          fill='none'
          stroke='currentColor'
          strokeWidth={2}
          strokeOpacity={0.3}
          className='text-text-tertiary'
        />

        {/* Completed tasks line */}
        <path d={completedPath} fill='none' stroke='currentColor' strokeWidth={3} className='text-accent-primary' />

        {/* Data points */}
        {data.map((d, i) => {
          const x = xScale(i);
          const yCompleted = yScale(d.completed);
          const yCreated = yScale(d.created);

          return (
            <g key={i}>
              {/* Created point */}
              <circle cx={x} cy={yCreated} r={3} fill='currentColor' className='text-text-tertiary opacity-30' />

              {/* Completed point */}
              <circle cx={x} cy={yCompleted} r={4} fill='currentColor' className='text-accent-primary' />

              {/* Hover area */}
              <circle
                cx={x}
                cy={yCompleted}
                r={12}
                fill='transparent'
                className='cursor-pointer hover:fill-accent-primary/10 transition-colors'
              >
                <title>
                  {formatDateLabel(d.date)}: {d.completed} completed, {d.created} created
                </title>
              </circle>
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className='flex items-center justify-center gap-6 mt-4 text-sm'>
        <div className='flex items-center gap-2'>
          <div className='w-4 h-0.5 bg-accent-primary' />
          <span className='text-text-secondary'>{language === 'zh' ? '已完成' : 'Completed'}</span>
        </div>
        <div className='flex items-center gap-2'>
          <div className='w-4 h-0.5 bg-text-tertiary opacity-30' />
          <span className='text-text-secondary'>{language === 'zh' ? '已创建' : 'Created'}</span>
        </div>
      </div>
    </div>
  );
};

export default CompletionTrend;
