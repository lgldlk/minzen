import React from 'react';

interface ViewLayoutProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

/**
 * ViewLayout Component
 *
 * A reusable layout component for all main views in the application.
 * Provides consistent header styling with sticky positioning and a content area.
 *
 * @param title - The main heading text displayed in the header
 * @param subtitle - Optional subtitle text shown below the title
 * @param icon - Optional icon or emoji displayed above the title
 * @param children - The main content of the view
 * @param className - Additional CSS classes to apply to the content wrapper
 */
export function ViewLayout({ title, subtitle, icon, children, className }: ViewLayoutProps) {
  return (
    <div className='flex-1 h-screen overflow-y-auto bg-bg-primary'>
      <div className='sticky top-0 z-10 border-b border-border-color bg-bg-primary/95 backdrop-blur-md'>
        <div className='max-w-7xl mx-auto px-12 py-8'>
          {icon && <div className='mb-4'>{icon}</div>}
          <h2 className='font-serif text-4xl font-bold tracking-tight text-text-primary'>{title}</h2>
          {subtitle && <p className='font-sans text-sm font-medium mt-2 text-text-secondary'>{subtitle}</p>}
        </div>
      </div>
      <div className={`max-w-7xl mx-auto px-12 py-12 ${className || ''}`}>{children}</div>
    </div>
  );
}
