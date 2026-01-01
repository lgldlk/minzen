import { memo, ReactNode } from 'react';

/**
 * SectionHeader Component
 *
 * Reusable header for task list sections with title and count badge.
 * Used throughout the app for consistent section styling.
 */
interface SectionHeaderProps {
  title: string;
  count?: number;
  icon?: ReactNode;
  className?: string;
  titleClassName?: string;
  countClassName?: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  count,
  icon,
  className = '',
  titleClassName = 'font-serif text-lg font-semibold text-stone-900 dark:text-stone-100',
  countClassName = 'text-sm font-medium text-stone-500 dark:text-stone-400',
}) => {
  return (
    <div className={`flex items-center gap-3 mb-4 ${className}`}>
      {icon && <div className='flex-shrink-0'>{icon}</div>}
      <h3 className={titleClassName}>{title}</h3>
      {count !== undefined && <span className={countClassName}>{count}</span>}
    </div>
  );
};

export default memo(SectionHeader);
