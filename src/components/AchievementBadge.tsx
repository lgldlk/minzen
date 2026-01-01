/**
 * Achievement Badge Component
 *
 * Displays a single achievement badge with icon, title, and progress
 */

import { Achievement, AchievementService } from '../services/AchievementService';
import { useTranslation } from '../i18n';

interface AchievementBadgeProps {
  achievement: Achievement;
  progress: number;
  unlocked: boolean;
  size?: 'small' | 'medium' | 'large';
  showProgress?: boolean;
}

const AchievementBadge: React.FC<AchievementBadgeProps> = ({
  achievement,
  progress,
  unlocked,
  size = 'medium',
  showProgress = true,
}) => {
  const { language } = useTranslation();

  const title = language === 'zh' ? achievement.titleZh : achievement.titleEn;
  const description = language === 'zh' ? achievement.descriptionZh : achievement.descriptionEn;

  const sizeClasses = {
    small: 'w-16 h-16',
    medium: 'w-24 h-24',
    large: 'w-32 h-32',
  };

  const iconSizes = {
    small: 'text-2xl',
    medium: 'text-4xl',
    large: 'text-5xl',
  };

  const tierColor = AchievementService.getTierColor(achievement.tier);
  const tierBg = AchievementService.getTierBgColor(achievement.tier);

  return (
    <div className='flex flex-col items-center'>
      {/* Badge circle */}
      <div
        className={`${sizeClasses[size]} rounded-full flex items-center justify-center transition-all ${
          unlocked
            ? `${tierBg} ring-4 ${tierColor.replace('text-', 'ring-')}`
            : 'bg-surface-secondary opacity-50 grayscale'
        }`}
        title={unlocked ? description : `${Math.round(progress)}% complete`}
      >
        <span className={iconSizes[size]}>{achievement.icon}</span>
      </div>

      {/* Title */}
      <div className='mt-2 text-center'>
        <div className={`text-sm font-medium ${unlocked ? 'text-text-primary' : 'text-text-tertiary'}`}>{title}</div>

        {/* Progress bar */}
        {showProgress && !unlocked && progress > 0 && (
          <div className='mt-1 w-20 h-1 bg-surface-secondary rounded-full overflow-hidden'>
            <div className={`h-full ${tierBg} transition-all`} style={{ width: `${progress}%` }} />
          </div>
        )}
      </div>
    </div>
  );
};

export default AchievementBadge;
