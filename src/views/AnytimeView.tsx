import { useCallback } from 'react';
import { useTranslation } from '../i18n';
import { ViewLayout } from '../components/layouts/ViewLayout';
import FilteredTaskView from '../components/common/FilteredTaskView';
import { Task } from '../types';

const AnytimeView: React.FC = () => {
  const { t } = useTranslation();

  // Memoize filter function to prevent unnecessary re-renders
  const filter = useCallback((task: Task) => task.status === 'anytime' && !task.completed, []);

  return (
    <ViewLayout title={t('views.anytime')} subtitle={t('views.anytime')}>
      <FilteredTaskView
        filter={filter}
        emptyTitle={t('empty.noTasksAnytime')}
        emptyDescription={t('empty.startAdding')}
        emptyIcon='🕐'
        enableDrag
        enableSelection
        showHeader={false}
      />
    </ViewLayout>
  );
};

export default AnytimeView;
