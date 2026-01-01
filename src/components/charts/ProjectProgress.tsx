/**
 * Project Progress Chart
 *
 * Displays project completion rates as a donut chart
 */

import { useMemo } from 'react';
import { ProjectStats } from '../../services/AnalyticsService';
import { useTranslation } from '../../i18n';

interface ProjectProgressProps {
  data: ProjectStats[];
  maxProjects?: number; // Show top N projects
}

const ProjectProgress: React.FC<ProjectProgressProps> = ({ data, maxProjects = 5 }) => {
  const { language } = useTranslation();

  // Sort by total tasks and take top N projects
  const topProjects = useMemo(() => data.sort((a, b) => b.total - a.total).slice(0, maxProjects), [data, maxProjects]);

  // Calculate total tasks across all projects
  const totalTasks = useMemo(() => topProjects.reduce((sum, p) => sum + p.total, 0), [topProjects]);

  // Generate donut chart segments
  const segments = useMemo(() => {
    const radius = 80;

    return topProjects.reduce<
      Array<{
        project: ProjectStats;
        pathData: string;
        color: string;
        percentage: number;
      }>
    >((acc, project, index) => {
      const percentage = totalTasks > 0 ? (project.total / totalTasks) * 100 : 0;
      const angle = (percentage / 100) * 360;

      // Calculate current angle from previous segments
      const currentAngle = acc.reduce((sum, seg) => sum + (seg.percentage / 100) * 360, -90);
      const startAngle = currentAngle;
      const endAngle = currentAngle + angle;

      // Calculate arc path
      const startRadians = (startAngle * Math.PI) / 180;
      const endRadians = (endAngle * Math.PI) / 180;

      const x1 = 100 + radius * Math.cos(startRadians);
      const y1 = 100 + radius * Math.sin(startRadians);
      const x2 = 100 + radius * Math.cos(endRadians);
      const y2 = 100 + radius * Math.sin(endRadians);

      const largeArcFlag = angle > 180 ? 1 : 0;

      const pathData = [`M ${x1} ${y1}`, `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`].join(' ');

      // Default colors if project doesn't have one
      const colors = [
        '#d4af37', // Nobel Gold
        '#6b7280', // Gray
        '#94a3b8', // Slate
        '#a78bfa', // Purple
        '#f59e0b', // Amber
      ];

      acc.push({
        project,
        pathData,
        color: project.color || colors[index % colors.length],
        percentage,
      });

      return acc;
    }, []);
  }, [topProjects, totalTasks]);

  if (topProjects.length === 0) {
    return (
      <div className='flex items-center justify-center h-64 text-text-tertiary'>
        {language === 'zh' ? '暂无项目数据' : 'No project data'}
      </div>
    );
  }

  return (
    <div className='flex flex-col lg:flex-row items-center gap-8'>
      {/* Donut Chart */}
      <div className='relative flex-shrink-0'>
        <svg width='200' height='200' viewBox='0 0 200 200'>
          {/* Background circle */}
          <circle
            cx='100'
            cy='100'
            r='80'
            fill='none'
            stroke='currentColor'
            strokeWidth='25'
            className='text-surface-secondary opacity-20'
          />

          {/* Project segments */}
          {segments.map((segment, index) => (
            <path
              key={index}
              d={segment.pathData}
              fill='none'
              stroke={segment.color}
              strokeWidth='25'
              strokeLinecap='round'
              className='transition-opacity hover:opacity-80 cursor-pointer'
            >
              <title>
                {segment.project.projectName}: {segment.project.completed}/{segment.project.total} (
                {segment.project.completionRate.toFixed(0)}%)
              </title>
            </path>
          ))}

          {/* Center text */}
          <text x='100' y='95' textAnchor='middle' className='text-2xl font-semibold fill-text-primary'>
            {topProjects.reduce((sum, p) => sum + p.completed, 0)}
          </text>
          <text x='100' y='110' textAnchor='middle' className='text-xs fill-text-tertiary'>
            {language === 'zh' ? '已完成' : 'Completed'}
          </text>
        </svg>
      </div>

      {/* Legend */}
      <div className='flex-1 space-y-3'>
        {segments.map((segment, index) => (
          <div key={index} className='flex items-center gap-3'>
            <div className='w-4 h-4 rounded flex-shrink-0' style={{ backgroundColor: segment.color }} />
            <div className='flex-1 min-w-0'>
              <div className='flex items-center justify-between gap-2'>
                <span className='text-sm font-medium text-text-primary truncate'>{segment.project.projectName}</span>
                <span className='text-xs text-text-tertiary whitespace-nowrap'>
                  {segment.project.completed}/{segment.project.total}
                </span>
              </div>
              <div className='flex items-center gap-2 mt-1'>
                {/* Progress bar */}
                <div className='flex-1 h-1.5 bg-surface-secondary rounded-full overflow-hidden'>
                  <div
                    className='h-full rounded-full transition-all'
                    style={{
                      width: `${segment.project.completionRate}%`,
                      backgroundColor: segment.color,
                    }}
                  />
                </div>
                <span className='text-xs text-text-tertiary whitespace-nowrap'>
                  {segment.project.completionRate.toFixed(0)}%
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProjectProgress;
