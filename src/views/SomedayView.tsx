import { useCallback } from 'react';
import { useTranslation } from '../i18n';
import { ViewLayout } from '../components/layouts/ViewLayout';
import FilteredTaskView from '../components/common/FilteredTaskView';
import { Task } from '../types';

const SomedayView: React.FC = () => {
  const { t } = useTranslation();

  // Memoize filter function to prevent unnecessary re-renders
  const filter = useCallback((task: Task) => task.status === 'someday' && !task.completed, []);

  return (
    <ViewLayout title={t('views.someday')} subtitle={t('views.someday')}>
      <FilteredTaskView
        filter={filter}
        emptyTitle={t('empty.noTasksSomeday')}
        emptyDescription={t('empty.startAdding')}
        emptyIcon='💭'
        enableDrag
        enableSelection
        showHeader={false}
      />
    </ViewLayout>
  );
};

export default SomedayView;
