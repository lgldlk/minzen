import { useEffect, useState } from 'react';
import { CheckCircleIcon, ExclamationCircleIcon } from '@heroicons/react/24/solid';
import { useTaskStore } from '../../store';
import { useTranslation } from '../../i18n';

const SaveStatusIndicator = () => {
  const { isSaving, lastSaved, saveError } = useTaskStore();
  const { t } = useTranslation();
  const [timeAgo, setTimeAgo] = useState<string>('');

  // Update time ago every minute
  useEffect(() => {
    const updateTimeAgo = () => {
      if (!lastSaved) return '';

      const now = new Date();
      const saved = new Date(lastSaved);
      const diffMs = now.getTime() - saved.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);

      if (diffMins < 1) {
        return t('common.justNow') || 'Just now';
      } else if (diffMins < 60) {
        return `${diffMins} ${t('common.minutesAgo') || 'min ago'}`;
      } else if (diffHours < 24) {
        return `${diffHours} ${t('common.hoursAgo') || 'hr ago'}`;
      } else {
        return `${diffDays} ${t('common.daysAgo') || 'days ago'}`;
      }
    };

    setTimeAgo(updateTimeAgo());

    // Update every minute
    const interval = setInterval(() => {
      setTimeAgo(updateTimeAgo());
    }, 60000);

    return () => clearInterval(interval);
  }, [lastSaved, t]);

  if (saveError) {
    return (
      <div className='flex items-center gap-2 text-xs text-alert-red'>
        <ExclamationCircleIcon className='w-3 h-3' />
        <span>{t('notifications.saveError') || 'Save failed'}</span>
      </div>
    );
  }

  if (isSaving) {
    return (
      <div className='flex items-center gap-2 text-xs text-nobel-gold'>
        <div className='w-2 h-2 rounded-full bg-nobel-gold animate-pulse' />
        <span>{t('common.saving') || 'Saving...'}</span>
      </div>
    );
  }

  if (lastSaved) {
    return (
      <div className='flex items-center gap-2 text-xs text-success-green'>
        <CheckCircleIcon className='w-3 h-3' />
        <span title={new Date(lastSaved).toLocaleString()}>
          {t('common.saved') || 'Saved'} {timeAgo}
        </span>
      </div>
    );
  }

  return null;
};

export default SaveStatusIndicator;
