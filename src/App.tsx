import { useState, useEffect, lazy, Suspense } from 'react';
import { Toaster } from 'react-hot-toast';
import { DndContext, DragEndEvent } from '@dnd-kit/core';
import { Sidebar } from './components/sidebar';
import DroppableView from './components/DroppableView';
// Keep critical views for initial load (inbox and today are most used)
import InboxView from './views/InboxView';
import TodayView from './views/TodayView';
// Lazy load less frequently accessed views
const UpcomingView = lazy(() => import('./views/UpcomingView'));
const AnytimeView = lazy(() => import('./views/AnytimeView'));
const SomedayView = lazy(() => import('./views/SomedayView'));
const LogbookView = lazy(() => import('./views/LogbookView'));
const SearchView = lazy(() => import('./views/SearchView'));
const ProjectView = lazy(() => import('./views/ProjectView'));
const AreaView = lazy(() => import('./views/AreaView'));
const DashboardView = lazy(() => import('./views/DashboardView'));
const FocusModeView = lazy(() => import('./views/FocusModeView'));
import MagicButton from './components/MagicButton';
import { QuickEntry } from './components/quick-entry';
import SearchBar from './components/SearchBar';
import ShortcutsHelpModal from './components/ShortcutsHelpModal';
import BatchActionBar from './components/BatchActionBar';
import OnboardingModal from './components/onboarding/OnboardingModal';
import PWAInstallPrompt from './components/PWAInstallPrompt';
// Lazy load settings modal (only used when opened)
const SettingsModal = lazy(() =>
  import('./components/settings/SettingsModal').then((m) => ({ default: m.SettingsModal }))
);
import { useTaskStore } from './store';
import { useAppShortcuts } from './hooks/useKeyboardShortcuts';
import { useCrossViewDragAndDrop } from './hooks/useDragAndDrop';
import { TaskStatus } from './types';
import { useTranslation } from './i18n';
import toast from 'react-hot-toast';

function App() {
  const [activeView, setActiveView] = useState('inbox');
  const [isQuickEntryOpen, setIsQuickEntryOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSearchViewActive, setIsSearchViewActive] = useState(false); // Separate state for search view
  const [isShortcutsHelpOpen, setIsShortcutsHelpOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isFocusModeOpen, setIsFocusModeOpen] = useState(false);
  const { hydrate, isHydrated, selectedTaskIds, clearSelection, updateTask, theme, hasCompletedOnboarding } =
    useTaskStore();
  const { t } = useTranslation();
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);

  // Cross-view drag and drop
  const { sensors, handleDragEnd } = useCrossViewDragAndDrop();

  // Hydrate state on mount
  useEffect(() => {
    hydrate();
  }, [hydrate]);

  // Show onboarding for new users
  useEffect(() => {
    if (isHydrated && !hasCompletedOnboarding) {
      setIsOnboardingOpen(true);
    }
  }, [isHydrated, hasCompletedOnboarding]);

  // Apply theme to DOM
  useEffect(() => {
    const applyTheme = (currentTheme: string) => {
      if (currentTheme === 'auto') {
        // Detect system preference
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
      } else {
        document.documentElement.setAttribute('data-theme', currentTheme);
      }
    };

    applyTheme(theme);

    // Listen for system theme changes when in auto mode
    if (theme === 'auto') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = () => applyTheme(theme);

      // Modern browsers
      if (mediaQuery.addEventListener) {
        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);
      }
      // Fallback for older browsers
      else if (mediaQuery.addListener) {
        mediaQuery.addListener(handleChange);
        return () => mediaQuery.removeListener(handleChange);
      }
    }
  }, [theme]);

  // Prevent black screen on Mac by handling visibility changes
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        // Force repaint when app becomes visible again
        document.body.style.display = 'none';
        document.body.offsetHeight; // Trigger reflow
        document.body.style.display = '';
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Global keyboard shortcuts
  useAppShortcuts({
    onNewTask: () => setIsQuickEntryOpen(true),
    onSearch: () => {
      setIsSearchOpen(true);
      setIsSearchViewActive(true);
    },
    onSettings: () => setIsSettingsOpen(true),
    onFocusMode: () => setIsFocusModeOpen(true),
    onEscape: () => {
      if (isFocusModeOpen) {
        setIsFocusModeOpen(false);
      } else if (isSettingsOpen) {
        setIsSettingsOpen(false);
      } else if (isSearchOpen) {
        setIsSearchOpen(false);
      } else if (isQuickEntryOpen) {
        setIsQuickEntryOpen(false);
      } else if (selectedTaskIds.size > 0) {
        clearSelection();
      }
    },
    onShowHelp: () => setIsShortcutsHelpOpen(true),
    onViewChange: (index) => {
      const views = ['inbox', 'today', 'upcoming', 'anytime', 'someday'];
      setActiveView(views[index]);
      setIsSearchViewActive(false); // Exit search view when switching to other views
    },
  });

  // Helper function to get valid QuickEntry defaults from active view
  const getQuickEntryDefaults = (view: string): { status: TaskStatus; projectId?: string } => {
    const validStatuses: TaskStatus[] = ['inbox', 'today', 'upcoming', 'anytime', 'someday'];

    if (validStatuses.includes(view as TaskStatus)) {
      return { status: view as TaskStatus };
    }

    // If viewing a project, set projectId and use 'inbox' status
    if (view.startsWith('project-')) {
      const projectId = view.replace('project-', '');
      return { status: 'inbox', projectId };
    }

    // Default fallback
    return { status: 'inbox' };
  };

  const renderView = () => {
    const content = (() => {
      // If search view is active (even after closing search bar), show search view
      if (isSearchViewActive) {
        return <SearchView onClose={() => setIsSearchOpen(false)} />;
      }

      // Check if it's a project view
      if (activeView.startsWith('project-')) {
        const projectId = activeView.replace('project-', '');
        return (
          <DroppableView id={activeView}>
            <ProjectView projectId={projectId} />
          </DroppableView>
        );
      }

      // Check if it's an area view
      if (activeView.startsWith('area-')) {
        const areaId = activeView.replace('area-', '');
        return (
          <DroppableView id={activeView}>
            <AreaView areaId={areaId} />
          </DroppableView>
        );
      }

      // Wrap views in DroppableView for cross-view drag and drop
      switch (activeView) {
        case 'inbox':
          return (
            <DroppableView id='inbox-view' status='inbox'>
              <InboxView />
            </DroppableView>
          );
        case 'today':
          return (
            <DroppableView id='today-view' status='today'>
              <TodayView />
            </DroppableView>
          );
        case 'upcoming':
          return (
            <DroppableView id='upcoming-view' status='upcoming'>
              <UpcomingView />
            </DroppableView>
          );
        case 'anytime':
          return (
            <DroppableView id='anytime-view' status='anytime'>
              <AnytimeView />
            </DroppableView>
          );
        case 'someday':
          return (
            <DroppableView id='someday-view' status='someday'>
              <SomedayView />
            </DroppableView>
          );
        case 'logbook':
          return <LogbookView />;
        case 'dashboard':
          return <DashboardView />;
        default:
          return (
            <DroppableView id='inbox-view' status='inbox'>
              <InboxView />
            </DroppableView>
          );
      }
    })();

    return (
      <Suspense
        fallback={
          <div className='flex flex-1 items-center justify-center'>
            <div className='text-center'>
              <div className='text-4xl mb-2 animate-pulse'>⏳</div>
              <div className='text-sm text-text-secondary'>{t('common.loading')}</div>
            </div>
          </div>
        }
      >
        {content}
      </Suspense>
    );
  };

  // Show loading state while hydrating
  if (!isHydrated) {
    return (
      <div className='flex h-screen items-center justify-center bg-bg-primary'>
        <div className='text-center'>
          <div className='text-6xl mb-4 animate-pulse'>📋</div>
          <div className='font-serif text-xl text-text-secondary'>{t('common.loading')}</div>
        </div>
      </div>
    );
  }

  // Helper to get status display name
  const getStatusName = (status: TaskStatus): string => {
    const statusKeys: Record<TaskStatus, string> = {
      inbox: 'views.inbox',
      today: 'views.today',
      upcoming: 'views.upcoming',
      anytime: 'views.anytime',
      someday: 'views.someday',
    };
    return t(statusKeys[status]);
  };

  // Handle cross-view drag and drop
  const onDragEnd = (event: DragEndEvent) => {
    handleDragEnd(event, {
      onDifferentView: (taskId, targetStatus) => {
        // Check if dragging to a project view
        if (targetStatus.startsWith('project-')) {
          const projectId = targetStatus.replace('project-', '');
          updateTask(taskId, { projectId });
          toast.success(t('tasks.moveToProject'));
        }
        // Check if dragging to an area view
        else if (targetStatus.startsWith('area-')) {
          const areaId = targetStatus.replace('area-', '');
          updateTask(taskId, { areaId });
          toast.success(t('tasks.moveToArea'));
        }
        // Normal status view (inbox/today/etc)
        else {
          updateTask(taskId, { status: targetStatus as TaskStatus });
          toast.success(`${t('tasks.moveTask')} ${getStatusName(targetStatus as TaskStatus)}`);
        }
      },
    });
  };

  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      <div className='flex h-screen overflow-hidden bg-bg-primary'>
        {/* Toast Notifications */}
        <Toaster
          position='bottom-right'
          toastOptions={{
            duration: 3000,
            style: {
              background: '#1c1917',
              color: '#f9f8f4',
              fontFamily: 'Inter, -apple-system, sans-serif',
              fontSize: '14px',
              borderRadius: '8px',
              padding: '12px 16px',
            },
            success: {
              iconTheme: {
                primary: '#C5A059',
                secondary: '#f9f8f4',
              },
            },
            error: {
              iconTheme: {
                primary: '#dc2626',
                secondary: '#f9f8f4',
              },
            },
          }}
        />

        {/* Sidebar */}
        <Sidebar
          activeView={activeView}
          onViewChange={(view) => {
            setActiveView(view);
            setIsSearchViewActive(false); // Exit search view when switching views
          }}
          onOpenSearch={() => {
            setIsSearchOpen(true);
            setIsSearchViewActive(true);
          }}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenHelp={() => setIsShortcutsHelpOpen(true)}
        />

        {/* Main Content */}
        {renderView()}

        {/* Magic Button */}
        <MagicButton onClick={() => setIsQuickEntryOpen(true)} />

        {/* Quick Entry Modal */}
        {(() => {
          const defaults = getQuickEntryDefaults(activeView);
          return (
            <QuickEntry
              isOpen={isQuickEntryOpen}
              onClose={() => setIsQuickEntryOpen(false)}
              defaultStatus={defaults.status}
              defaultProjectId={defaults.projectId}
            />
          );
        })()}

        {/* Search Bar Modal */}
        <SearchBar isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

        {/* Shortcuts Help Modal */}
        <ShortcutsHelpModal isOpen={isShortcutsHelpOpen} onClose={() => setIsShortcutsHelpOpen(false)} />

        {/* Settings Modal */}
        {isSettingsOpen && (
          <Suspense fallback={null}>
            <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
          </Suspense>
        )}

        {/* Batch Action Bar - shows when tasks are selected */}
        <BatchActionBar />

        {/* Onboarding Modal */}
        <OnboardingModal isOpen={isOnboardingOpen} onClose={() => setIsOnboardingOpen(false)} />

        {/* Focus Mode - Full screen overlay */}
        {isFocusModeOpen && (
          <Suspense fallback={null}>
            <div className='fixed inset-0 z-50'>
              <FocusModeView onClose={() => setIsFocusModeOpen(false)} />
            </div>
          </Suspense>
        )}

        {/* PWA Install Prompt */}
        <PWAInstallPrompt />
      </div>
    </DndContext>
  );
}

export default App;
