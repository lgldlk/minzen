/**
 * Sidebar Component
 *
 * Main sidebar with navigation, projects, and areas.
 */

import { motion } from 'framer-motion';
import { useState } from 'react';
import { useTaskStore } from '../../store';
import { MagnifyingGlassIcon, Cog6ToothIcon, QuestionMarkCircleIcon } from '@heroicons/react/24/outline';
import { ProjectAreaModal } from '../project-area-modal';
import { ConfirmDialog } from '../ConfirmDialog';
import { Project, Area } from '../../types';
import { useTranslation } from '../../i18n';
import SidebarNav from './SidebarNav';
import SidebarProjects from './SidebarProjects';
import { UndoRedoButtons } from '../UndoRedoButtons';
import SaveStatusIndicator from './SaveStatusIndicator';
import toast from 'react-hot-toast';

interface SidebarProps {
  activeView: string;
  onViewChange: (view: string) => void;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
  onOpenHelp?: () => void;
}

type ModalMode = 'create-project' | 'create-area' | 'edit-project' | 'edit-area';

const Sidebar: React.FC<SidebarProps> = ({ activeView, onViewChange, onOpenSearch, onOpenSettings, onOpenHelp }) => {
  const { tasks, projects, areas, deleteProject, deleteArea } = useTaskStore();
  const { t } = useTranslation();

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<ModalMode>('create-project');
  const [editItem, setEditItem] = useState<Project | Area | undefined>(undefined);

  // Confirm dialog state
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const openCreateProject = () => {
    setModalMode('create-project');
    setEditItem(undefined);
    setIsModalOpen(true);
  };

  const openCreateArea = () => {
    setModalMode('create-area');
    setEditItem(undefined);
    setIsModalOpen(true);
  };

  const openEditProject = (project: Project, e: React.MouseEvent) => {
    e.stopPropagation();
    setModalMode('edit-project');
    setEditItem(project);
    setIsModalOpen(true);
  };

  const openEditArea = (area: Area, e: React.MouseEvent) => {
    e.stopPropagation();
    setModalMode('edit-area');
    setEditItem(area);
    setIsModalOpen(true);
  };

  const handleDeleteProject = (project: Project) => {
    const taskCount = tasks.filter((t) => t.projectId === project.id && !t.completed).length;
    setConfirmDialog({
      isOpen: true,
      title: '删除项目',
      message: `确定要删除项目"${project.title}"吗？${taskCount > 0 ? `该项目有 ${taskCount} 个未完成任务。` : ''}`,
      onConfirm: () => {
        deleteProject(project.id);
        toast.success(t('notifications.projectDeleted'));
        // If currently viewing this project, switch to inbox
        if (activeView === `project-${project.id}`) {
          onViewChange('inbox');
        }
      },
    });
  };

  const handleDeleteArea = (area: Area) => {
    setConfirmDialog({
      isOpen: true,
      title: '删除领域',
      message: `确定要删除领域"${area.title}"吗？`,
      onConfirm: () => {
        deleteArea(area.id);
        toast.success(t('notifications.areaDeleted'));
        // If currently viewing this area, switch to inbox
        if (activeView === `area-${area.id}`) {
          onViewChange('inbox');
        }
      },
    });
  };

  return (
    <>
      <div className='w-64 sm:w-72 lg:w-80 h-screen glass-nav flex flex-col pt-8'>
        {/* Header - Prestigious Branding */}
        <div className='px-8 pb-6 border-b border-stone-200'>
          <h1 className='font-serif text-3xl font-bold tracking-tight text-stone-900'>Minzen</h1>
          <div className='mt-2 w-12 h-0.5 bg-nobel-gold'></div>

          {/* Save Status Indicator & Undo/Redo */}
          <div className='mt-3 flex items-center justify-between text-xs text-stone-400'>
            <SaveStatusIndicator />
            <UndoRedoButtons />
          </div>
        </div>

        {/* Search Button */}
        <div className='px-4 pt-4'>
          <motion.button
            onClick={onOpenSearch}
            className='w-full flex items-center gap-3 px-4 py-2.5 rounded-md text-left transition-all border border-stone-200 bg-white/50 hover:bg-white hover:border-stone-300 group'
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
          >
            <MagnifyingGlassIcon className='w-4 h-4 text-stone-400 group-hover:text-stone-600' />
            <span className='font-sans text-sm text-stone-400 group-hover:text-stone-600'>{t('common.search')}...</span>
            <kbd className='ml-auto px-1.5 py-0.5 bg-stone-100 rounded text-xs font-mono text-stone-400'>⌘K</kbd>
          </motion.button>
        </div>

        {/* Unified Scrollable Content Area */}
        <div className='flex-1 overflow-y-auto overflow-x-hidden'>
          {/* Main Views */}
          <SidebarNav activeView={activeView} tasks={tasks} onViewChange={onViewChange} />

          {/* Projects & Areas */}
          <SidebarProjects
            activeView={activeView}
            projects={projects}
            areas={areas}
            tasks={tasks}
            onViewChange={onViewChange}
            onCreateProject={openCreateProject}
            onCreateArea={openCreateArea}
            onEditProject={openEditProject}
            onEditArea={openEditArea}
            onDeleteProject={handleDeleteProject}
            onDeleteArea={handleDeleteArea}
          />
        </div>

        {/* Footer - Logbook & Settings */}
        <div className='mt-auto p-4 border-t border-stone-200 space-y-2'>
          <motion.button
            onClick={() => onViewChange('logbook')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-md text-left transition-all border ${
              activeView === 'logbook'
                ? 'bg-nobel-gold/10 border-nobel-gold text-nobel-gold-dark'
                : 'border-transparent text-stone-700 hover:bg-white/40'
            }`}
            whileHover={{ x: 3 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2 }}
          >
            <span className='text-xl opacity-90'>✅</span>
            <span className='font-sans font-medium text-[15px]'>{t('views.logbook')}</span>
          </motion.button>

          {/* Settings Button */}
          <motion.button
            onClick={onOpenSettings}
            className='w-full flex items-center gap-3 px-4 py-3 rounded-md text-left transition-all border border-transparent text-stone-700 hover:bg-white/40'
            whileHover={{ x: 3 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2 }}
          >
            <Cog6ToothIcon className='w-5 h-5 opacity-70' />
            <span className='font-sans font-medium text-[15px]'>{t('common.settings')}</span>
            <kbd className='ml-auto px-1.5 py-0.5 bg-stone-100 rounded text-xs font-mono text-stone-400'>⌘,</kbd>
          </motion.button>

          {/* Keyboard Shortcuts Help Button */}
          {onOpenHelp && (
            <motion.button
              onClick={onOpenHelp}
              className='w-full flex items-center gap-3 px-4 py-3 rounded-md text-left transition-all border border-transparent text-stone-700 hover:bg-white/40'
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              <QuestionMarkCircleIcon className='w-5 h-5 opacity-70' />
              <span className='font-sans font-medium text-[15px]'>
                {t('shortcuts.keyboardShortcuts') || 'Keyboard Shortcuts'}
              </span>
              <kbd className='ml-auto px-1.5 py-0.5 bg-stone-100 rounded text-xs font-mono text-stone-400'>?</kbd>
            </motion.button>
          )}
        </div>
      </div>

      {/* Project/Area Modal */}
      <ProjectAreaModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mode={modalMode}
        editItem={editItem}
        onViewChange={onViewChange}
      />

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmLabel='删除'
        cancelLabel='取消'
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
        danger
      />
    </>
  );
};

export default Sidebar;
