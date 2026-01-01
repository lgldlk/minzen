import { motion } from 'framer-motion';
import { ArrowDownTrayIcon, ArrowUpTrayIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { useTaskStore } from '../../store';
import { useTranslation } from '../../i18n';
import { exportDataToFile } from '../../utils/exportData';
import { importDataFromFile } from '../../utils/importData';
import { useState, useRef } from 'react';
import toast from 'react-hot-toast';

export function DataManagement() {
  const { t } = useTranslation();
  const { tasks, projects, areas, tags } = useTaskStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isImporting, setIsImporting] = useState(false);

  const handleExportJSON = () => {
    exportDataToFile(tasks, projects, areas, tags, 'json');
    toast.success(t('settings.exportSuccess'));
  };

  const handleExportCSV = () => {
    exportDataToFile(tasks, projects, areas, tags, 'csv');
    toast.success(t('settings.exportSuccess'));
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsImporting(true);

    try {
      const result = await importDataFromFile(file);

      if (!result.success) {
        toast.error(result.error || t('settings.importError'));
        return;
      }

      // Show warnings if any
      if (result.warnings && result.warnings.length > 0) {
        console.warn('Import warnings:', result.warnings);
        toast(t('settings.importWarnings'), { icon: '⚠️' });
      }

      // Ask for confirmation before replacing data
      const confirmed = window.confirm(
        t('settings.importConfirm')
          .replace('{tasks}', String(result.data?.tasks.length || 0))
          .replace('{projects}', String(result.data?.projects.length || 0))
          .replace('{areas}', String(result.data?.areas.length || 0))
      );

      if (confirmed && result.data) {
        // Import data into store
        useTaskStore.setState({
          tasks: result.data.tasks,
          projects: result.data.projects,
          areas: result.data.areas,
          tags: result.data.tags,
        });

        toast.success(t('settings.importSuccess'));
      }
    } catch (error) {
      toast.error(t('settings.importError'));
      console.error('Import error:', error);
    } finally {
      setIsImporting(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className='space-y-4'>
      <h3 className='text-sm font-semibold text-text-secondary uppercase tracking-wider'>
        {t('settings.dataManagement')}
      </h3>

      {/* Warning */}
      <div className='flex items-start gap-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg'>
        <ExclamationTriangleIcon className='w-5 h-5 text-yellow-600 dark:text-yellow-500 flex-shrink-0 mt-0.5' />
        <p className='text-xs text-yellow-800 dark:text-yellow-200'>{t('settings.dataWarning')}</p>
      </div>

      {/* Export Section */}
      <div className='space-y-2'>
        <label className='text-sm font-medium text-text-primary'>{t('settings.exportData')}</label>
        <div className='flex gap-2'>
          <motion.button
            onClick={handleExportJSON}
            className='flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-bg-secondary hover:bg-hover-bg border border-border-color rounded-lg text-sm font-medium text-text-primary transition-colors'
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <ArrowDownTrayIcon className='w-4 h-4' />
            {t('settings.exportJSON')}
          </motion.button>
          <motion.button
            onClick={handleExportCSV}
            className='flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-bg-secondary hover:bg-hover-bg border border-border-color rounded-lg text-sm font-medium text-text-primary transition-colors'
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <ArrowDownTrayIcon className='w-4 h-4' />
            {t('settings.exportCSV')}
          </motion.button>
        </div>
      </div>

      {/* Import Section */}
      <div className='space-y-2'>
        <label className='text-sm font-medium text-text-primary'>{t('settings.importData')}</label>
        <motion.button
          onClick={handleImportClick}
          disabled={isImporting}
          className='w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-accent-primary hover:bg-accent-dark disabled:bg-gray-400 text-white rounded-lg text-sm font-medium transition-colors'
          whileHover={{ scale: isImporting ? 1 : 1.02 }}
          whileTap={{ scale: isImporting ? 1 : 0.98 }}
        >
          <ArrowUpTrayIcon className='w-4 h-4' />
          {isImporting ? t('settings.importing') : t('settings.importJSON')}
        </motion.button>
        <input ref={fileInputRef} type='file' accept='.json' onChange={handleFileChange} className='hidden' />
      </div>

      {/* Data Summary */}
      <div className='pt-3 border-t border-border-color'>
        <p className='text-xs text-text-tertiary'>
          {t('settings.currentData')
            .replace('{tasks}', String(tasks.length))
            .replace('{projects}', String(projects.length))
            .replace('{areas}', String(areas.length))}
        </p>
      </div>
    </div>
  );
}
