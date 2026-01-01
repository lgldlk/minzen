import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTaskStore } from '../store';
import TaskItem from '../components/TaskItem';
import { SearchFilters } from '../components/search-filters';
import { MagnifyingGlassIcon, FunnelIcon } from '@heroicons/react/24/outline';

interface SearchViewProps {
  onClose: () => void;
}

const SearchView: React.FC<SearchViewProps> = () => {
  const { searchQuery, searchFilters, getFilteredTasks, getAdvancedFilteredTasks, toggleTask, updateTask, deleteTask } =
    useTaskStore();

  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  // Use advanced filtering if any filters are set, otherwise use simple search
  const hasActiveFilters = Object.keys(searchFilters).length > 0;
  const filteredTasks = hasActiveFilters ? getAdvancedFilteredTasks() : getFilteredTasks();
  const hasQuery = searchQuery.trim().length > 0 || hasActiveFilters;

  const activeFilterCount = Object.keys(searchFilters).filter((key) => {
    const value = searchFilters[key as keyof typeof searchFilters];
    if (Array.isArray(value)) return value.length > 0;
    return value !== undefined;
  }).length;

  return (
    <div className='flex-1 h-screen overflow-y-auto bg-cream'>
      {/* Header */}
      <div className='sticky top-0 z-10 border-b border-stone-200 bg-cream/95 backdrop-blur-md'>
        <div className='max-w-7xl mx-auto px-12 py-8'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-3'>
              <MagnifyingGlassIcon className='w-8 h-8 text-stone-400' />
              <h2 className='font-serif text-4xl font-bold tracking-tight text-stone-900'>
                {hasQuery ? `搜索: "${searchQuery}"` : '搜索'}
              </h2>
            </div>
            <button
              onClick={() => setIsFiltersOpen(true)}
              className='flex items-center gap-2 px-4 py-2 bg-stone-200 hover:bg-stone-300 rounded-lg transition-colors relative'
            >
              <FunnelIcon className='w-5 h-5 text-stone-700' />
              <span className='font-sans text-sm font-semibold text-stone-700'>过滤器</span>
              {activeFilterCount > 0 && (
                <span className='absolute -top-1 -right-1 bg-nobel-gold text-cream text-xs font-bold px-1.5 py-0.5 rounded-full'>
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>
          {hasQuery && (
            <p className='font-sans text-sm font-medium mt-2 text-stone-500'>找到 {filteredTasks.length} 个任务</p>
          )}
        </div>
      </div>

      {/* Search Results */}
      <div className='max-w-7xl mx-auto px-12 py-12'>
        {!hasQuery ? (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
            className='text-center py-24'
          >
            <div className='text-7xl mb-6 opacity-40 grayscale'>🔍</div>
            <h3 className='font-serif text-2xl font-semibold mb-3 text-stone-900'>开始搜索</h3>
            <p className='font-sans text-base text-stone-600'>输入关键词搜索任务标题、备注或标签</p>
          </motion.div>
        ) : filteredTasks.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
            className='text-center py-24'
          >
            <div className='text-7xl mb-6 opacity-40 grayscale'>😕</div>
            <h3 className='font-serif text-2xl font-semibold mb-3 text-stone-900'>未找到匹配的任务</h3>
            <p className='font-sans text-base text-stone-600'>尝试使用不同的关键词</p>
          </motion.div>
        ) : (
          <AnimatePresence mode='popLayout'>
            {filteredTasks.map((task) => (
              <TaskItem key={task.id} task={task} onToggle={toggleTask} onUpdate={updateTask} onDelete={deleteTask} />
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Filters Panel */}
      <SearchFilters isOpen={isFiltersOpen} onClose={() => setIsFiltersOpen(false)} />
    </div>
  );
};

export default SearchView;
