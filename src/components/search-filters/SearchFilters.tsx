/**
 * Search Filters Panel
 *
 * Side panel with advanced filtering UI.
 */

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTaskStore } from '../../store';
import { SearchFilters as SearchFiltersType } from '../../services';
import { FilterValue } from '../../types';
import { FunnelIcon, XMarkIcon } from '@heroicons/react/24/outline';
import StatusFilter from './StatusFilter';
import RelationshipFilters from './RelationshipFilters';
import QuickFilters from './QuickFilters';

interface SearchFiltersProps {
  isOpen: boolean;
  onClose: () => void;
}

const SearchFilters: React.FC<SearchFiltersProps> = ({ isOpen, onClose }) => {
  const { projects, areas, tags, searchFilters, setSearchFilters, clearSearchFilters } = useTaskStore();

  const [localFilters, setLocalFilters] = useState<SearchFiltersType>(searchFilters);

  const updateFilter = useCallback((key: keyof SearchFiltersType, value: FilterValue) => {
    setLocalFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const toggleArrayFilter = useCallback((key: 'statuses' | 'projectIds' | 'areaIds' | 'tagIds', value: string) => {
    setLocalFilters((prev) => {
      const current = (prev[key] as string[]) || [];
      const newValue = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
      return { ...prev, [key]: newValue };
    });
  }, []);

  const applyFilters = () => {
    setSearchFilters(localFilters);
    onClose();
  };

  const handleClearAll = () => {
    setLocalFilters({});
    clearSearchFilters();
  };

  const activeFilterCount = Object.keys(localFilters).filter((key) => {
    const value = localFilters[key as keyof SearchFiltersType];
    if (Array.isArray(value)) return value.length > 0;
    return value !== undefined;
  }).length;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className='fixed inset-0 bg-black/30 backdrop-blur-sm z-40'
            onClick={onClose}
          />

          {/* Filter Panel */}
          <motion.div
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className='fixed right-0 top-0 h-screen w-96 bg-cream shadow-2xl z-50 overflow-y-auto'
          >
            <div className='p-6'>
              {/* Header */}
              <div className='flex items-center justify-between mb-6'>
                <div className='flex items-center gap-3'>
                  <FunnelIcon className='w-6 h-6 text-nobel-gold' />
                  <h2 className='font-serif text-2xl font-bold text-stone-900'>过滤器</h2>
                  {activeFilterCount > 0 && (
                    <span className='bg-nobel-gold text-cream text-xs font-bold px-2 py-1 rounded-full'>
                      {activeFilterCount}
                    </span>
                  )}
                </div>
                <button onClick={onClose} className='p-2 hover:bg-stone-200 rounded-lg transition-colors'>
                  <XMarkIcon className='w-5 h-5 text-stone-600' />
                </button>
              </div>

              {/* Status Filter */}
              <StatusFilter
                selectedStatuses={localFilters.statuses || []}
                onToggle={(status) => toggleArrayFilter('statuses', status)}
              />

              {/* Relationship Filters */}
              <RelationshipFilters
                projects={projects}
                areas={areas}
                tags={tags}
                selectedProjectIds={localFilters.projectIds || []}
                selectedAreaIds={localFilters.areaIds || []}
                selectedTagIds={localFilters.tagIds || []}
                onToggleProject={(id) => toggleArrayFilter('projectIds', id)}
                onToggleArea={(id) => toggleArrayFilter('areaIds', id)}
                onToggleTag={(id) => toggleArrayFilter('tagIds', id)}
              />

              {/* Quick Filters */}
              <QuickFilters
                completed={localFilters.completed}
                hasDueDate={localFilters.hasDueDate}
                hasNotes={localFilters.hasNotes}
                hasChecklist={localFilters.hasChecklist}
                onToggleCompleted={(value) => updateFilter('completed', value)}
                onToggleDueDate={(value) => updateFilter('hasDueDate', value)}
                onToggleNotes={(value) => updateFilter('hasNotes', value)}
                onToggleChecklist={(value) => updateFilter('hasChecklist', value)}
              />

              {/* Actions */}
              <div className='flex gap-3 mt-8'>
                <button
                  onClick={handleClearAll}
                  className='flex-1 px-4 py-2.5 bg-stone-200 text-stone-700 rounded-lg font-sans text-sm font-semibold hover:bg-stone-300 transition-colors'
                >
                  清除所有
                </button>
                <button
                  onClick={applyFilters}
                  className='flex-1 px-4 py-2.5 bg-nobel-gold text-cream rounded-lg font-sans text-sm font-semibold hover:bg-opacity-90 transition-colors'
                >
                  应用过滤器
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default SearchFilters;
