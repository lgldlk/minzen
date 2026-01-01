/**
 * Dashboard View
 *
 * Personal productivity dashboard with analytics and insights
 */

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ChartBarIcon, FireIcon, TrophyIcon, ClockIcon } from '@heroicons/react/24/outline';
import { useTaskStore } from '../store';
import { useTranslation } from '../i18n';
import { AnalyticsService } from '../services/AnalyticsService';
import CompletionTrend from '../components/charts/CompletionTrend';
import ProjectProgress from '../components/charts/ProjectProgress';
import TagCloud from '../components/charts/TagCloud';

type Period = 'week' | 'month' | 'year';

const DashboardView: React.FC = () => {
  const { language } = useTranslation();
  const { tasks, projects } = useTaskStore();
  const [selectedPeriod, setSelectedPeriod] = useState<Period>('month');

  // Calculate analytics data
  const stats = useMemo(() => AnalyticsService.getCompletionStats(tasks), [tasks]);

  const trendData = useMemo(() => AnalyticsService.getCompletionTrend(tasks, selectedPeriod), [tasks, selectedPeriod]);

  const projectStats = useMemo(() => AnalyticsService.getProjectStats(tasks, projects), [tasks, projects]);

  const tagStats = useMemo(() => AnalyticsService.getTagStats(tasks), [tasks]);

  const streakData = useMemo(() => AnalyticsService.getCompletionStreak(tasks), [tasks]);

  const productivityMetrics = useMemo(() => AnalyticsService.getProductivityMetrics(tasks), [tasks]);

  // Stat cards data
  const statCards = [
    {
      icon: ChartBarIcon,
      label: language === 'zh' ? '完成率' : 'Completion Rate',
      value: `${stats.completionRate.toFixed(0)}%`,
      subtext: `${stats.completed}/${stats.total}`,
      color: 'text-accent-primary',
    },
    {
      icon: FireIcon,
      label: language === 'zh' ? '连续天数' : 'Current Streak',
      value: `${streakData.currentStreak}`,
      subtext: language === 'zh' ? `最长 ${streakData.longestStreak} 天` : `Best: ${streakData.longestStreak} days`,
      color: 'text-orange-500',
    },
    {
      icon: TrophyIcon,
      label: language === 'zh' ? '已完成任务' : 'Tasks Completed',
      value: `${productivityMetrics.totalTasksCompleted}`,
      subtext:
        language === 'zh'
          ? `平均 ${productivityMetrics.tasksPerDay.toFixed(1)} 个/天`
          : `Avg: ${productivityMetrics.tasksPerDay.toFixed(1)}/day`,
      color: 'text-green-500',
    },
    {
      icon: ClockIcon,
      label: language === 'zh' ? '平均完成时长' : 'Avg. Completion Time',
      value: `${productivityMetrics.averageCompletionTime.toFixed(1)}`,
      subtext: language === 'zh' ? '天' : 'days',
      color: 'text-blue-500',
    },
  ];

  const periodLabels = {
    week: language === 'zh' ? '本周' : 'Week',
    month: language === 'zh' ? '本月' : 'Month',
    year: language === 'zh' ? '本年' : 'Year',
  };

  return (
    <div className='h-full overflow-y-auto'>
      <div className='max-w-7xl mx-auto p-6 space-y-8'>
        {/* Header */}
        <div>
          <h1 className='text-3xl font-serif font-semibold text-text-primary mb-2'>
            {language === 'zh' ? '个人效能仪表盘' : 'Personal Dashboard'}
          </h1>
          <p className='text-text-secondary'>
            {language === 'zh' ? '洞察你的生产力数据' : 'Insights into your productivity'}
          </p>
        </div>

        {/* Stat Cards */}
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'>
          {statCards.map((card, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className='glass-panel p-6'
            >
              <div className='flex items-start justify-between mb-3'>
                <card.icon className={`w-6 h-6 ${card.color}`} />
              </div>
              <div className='text-3xl font-semibold text-text-primary mb-1'>{card.value}</div>
              <div className='text-sm text-text-secondary mb-1'>{card.label}</div>
              <div className='text-xs text-text-tertiary'>{card.subtext}</div>
            </motion.div>
          ))}
        </div>

        {/* Completion Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className='glass-panel p-6'
        >
          <div className='flex items-center justify-between mb-6'>
            <h2 className='text-xl font-semibold text-text-primary'>
              {language === 'zh' ? '完成趋势' : 'Completion Trend'}
            </h2>
            {/* Period selector */}
            <div className='flex gap-2'>
              {(['week', 'month', 'year'] as Period[]).map((period) => (
                <button
                  key={period}
                  onClick={() => setSelectedPeriod(period)}
                  className={`px-3 py-1 rounded-lg text-sm transition-colors ${
                    selectedPeriod === period
                      ? 'bg-accent-primary text-white'
                      : 'bg-surface-secondary text-text-secondary hover:bg-surface-tertiary'
                  }`}
                >
                  {periodLabels[period]}
                </button>
              ))}
            </div>
          </div>
          <CompletionTrend data={trendData} period={selectedPeriod} />
        </motion.div>

        {/* Project Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className='glass-panel p-6'
        >
          <h2 className='text-xl font-semibold text-text-primary mb-6'>
            {language === 'zh' ? '项目进度' : 'Project Progress'}
          </h2>
          <ProjectProgress data={projectStats} />
        </motion.div>

        {/* Tag Cloud */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className='glass-panel p-6'
        >
          <h2 className='text-xl font-semibold text-text-primary mb-6'>{language === 'zh' ? '标签云' : 'Tag Cloud'}</h2>
          <TagCloud data={tagStats} />
        </motion.div>

        {/* Insights */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className='glass-panel p-6'
        >
          <h2 className='text-xl font-semibold text-text-primary mb-4'>{language === 'zh' ? '洞察' : 'Insights'}</h2>
          <div className='space-y-3 text-text-secondary'>
            {productivityMetrics.mostProductiveHour >= 0 && (
              <p>
                {language === 'zh' ? '你最高效的时间是' : 'Your most productive time is'}{' '}
                <span className='font-semibold text-accent-primary'>{productivityMetrics.mostProductiveHour}:00</span>
              </p>
            )}
            {stats.overdue > 0 && (
              <p className='text-yellow-600'>
                {language === 'zh' ? '你有' : 'You have'} <span className='font-semibold'>{stats.overdue}</span>{' '}
                {language === 'zh' ? '个逾期任务需要关注' : 'overdue tasks that need attention'}
              </p>
            )}
            {streakData.currentStreak >= 7 && (
              <p className='text-green-600'>
                {language === 'zh'
                  ? `太棒了!你已经连续完成任务 ${streakData.currentStreak} 天了!`
                  : `Great job! You've been on a ${streakData.currentStreak}-day streak!`}
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default DashboardView;
