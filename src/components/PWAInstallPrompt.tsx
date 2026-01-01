/**
 * PWA Install Prompt Component
 *
 * Prompts users to install the app as a PWA
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { XMarkIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import { usePWA } from '../hooks/usePWA';
import { useTranslation } from '../i18n';

const PWAInstallPrompt: React.FC = () => {
  const { isInstallable, promptInstall } = usePWA();
  const { language } = useTranslation();
  const [isDismissed, setIsDismissed] = useState(false);

  if (!isInstallable || isDismissed) {
    return null;
  }

  const handleInstall = async () => {
    const installed = await promptInstall();
    if (installed) {
      setIsDismissed(true);
    }
  };

  const handleDismiss = () => {
    setIsDismissed(true);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        className='pwa-install-prompt'
      >
        <div className='flex items-start gap-3'>
          {/* Icon */}
          <div className='flex-shrink-0 w-10 h-10 rounded-lg bg-accent-primary/10 flex items-center justify-center'>
            <ArrowDownTrayIcon className='w-5 h-5 text-accent-primary' />
          </div>

          {/* Content */}
          <div className='flex-1'>
            <h3 className='text-sm font-semibold text-text-primary mb-1'>
              {language === 'zh' ? '安装 Minzen' : 'Install Minzen'}
            </h3>
            <p className='text-xs text-text-secondary mb-3'>
              {language === 'zh'
                ? '安装到主屏幕，离线访问，更快启动'
                : 'Install on home screen for offline access and faster launch'}
            </p>

            {/* Actions */}
            <div className='flex items-center gap-2'>
              <button
                onClick={handleInstall}
                className='px-4 py-2 bg-accent-primary text-white text-xs font-medium rounded-lg hover:bg-accent-dark transition-colors'
              >
                {language === 'zh' ? '安装' : 'Install'}
              </button>
              <button
                onClick={handleDismiss}
                className='px-4 py-2 text-text-secondary text-xs font-medium hover:text-text-primary transition-colors'
              >
                {language === 'zh' ? '暂不' : 'Not now'}
              </button>
            </div>
          </div>

          {/* Close button */}
          <button
            onClick={handleDismiss}
            className='flex-shrink-0 p-1 text-text-tertiary hover:text-text-primary transition-colors'
          >
            <XMarkIcon className='w-4 h-4' />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default PWAInstallPrompt;
