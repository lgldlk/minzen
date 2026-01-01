/**
 * Sidebar Projects & Areas Component
 *
 * Projects and areas section with creation buttons.
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import { PlusIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import { Project, Area, Task } from '../../types';
import { ContextMenu, useContextMenu } from '../ContextMenu';

interface SidebarProjectsProps {
  activeView: string;
  projects: Project[];
  areas: Area[];
  tasks: Task[];
  onViewChange: (view: string) => void;
  onCreateProject: () => void;
  onCreateArea: () => void;
  onEditProject: (project: Project, e: React.MouseEvent) => void;
  onEditArea: (area: Area, e: React.MouseEvent) => void;
  onDeleteProject: (project: Project) => void;
  onDeleteArea: (area: Area) => void;
}

const SidebarProjects: React.FC<SidebarProjectsProps> = ({
  activeView,
  projects,
  areas,
  tasks,
  onViewChange,
  onCreateProject,
  onCreateArea,
  onEditProject,
  onEditArea,
  onDeleteProject,
  onDeleteArea,
}) => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedArea, setSelectedArea] = useState<Area | null>(null);
  const {
    contextMenu: projectContextMenu,
    handleContextMenu: handleProjectContextMenu,
    closeContextMenu: closeProjectContextMenu,
  } = useContextMenu();
  const {
    contextMenu: areaContextMenu,
    handleContextMenu: handleAreaContextMenu,
    closeContextMenu: closeAreaContextMenu,
  } = useContextMenu();

  return (
    <>
      {/* Hairline Divider */}
      <hr className='divider-hairline my-6 border-stone-200 mx-4' />

      {/* Areas Section */}
      <div className='pt-2 px-4'>
        <div className='flex items-center justify-between px-4 py-2 mb-2'>
          <span className='font-sans text-xs font-bold uppercase tracking-widest text-stone-500'>Areas</span>
          <motion.button
            onClick={onCreateArea}
            className='p-1 rounded-md hover:bg-stone-200 transition-colors'
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            title='新建区域'
          >
            <PlusIcon className='w-4 h-4 text-stone-500' />
          </motion.button>
        </div>
        {areas.length === 0 ? (
          <div className='px-4 py-2 font-sans text-sm italic text-stone-400'>No areas yet</div>
        ) : (
          areas.map((area) => (
            <motion.button
              key={area.id}
              onClick={() => onViewChange(`area-${area.id}`)}
              onDoubleClick={(e) => onEditArea(area, e)}
              onContextMenu={(e) => {
                setSelectedArea(area);
                handleAreaContextMenu(e);
              }}
              className={`w-full flex items-center justify-between px-4 py-2.5 rounded-md text-left transition-all border ${
                activeView === `area-${area.id}`
                  ? 'bg-nobel-gold/10 border-nobel-gold text-nobel-gold-dark'
                  : 'border-transparent text-stone-600 hover:bg-white/30'
              }`}
              whileHover={{ x: 3 }}
              transition={{ duration: 0.2 }}
              title='双击编辑或右键打开菜单'
            >
              <span className='font-sans text-sm font-medium'>{area.title}</span>
            </motion.button>
          ))
        )}
      </div>

      {/* Projects Section */}
      <div className='pt-6 px-4'>
        <div className='flex items-center justify-between px-4 py-2 mb-2'>
          <span className='font-sans text-xs font-bold uppercase tracking-widest text-stone-500'>Projects</span>
          <motion.button
            onClick={onCreateProject}
            className='p-1 rounded-md hover:bg-stone-200 transition-colors'
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            title='新建项目'
          >
            <PlusIcon className='w-4 h-4 text-stone-500' />
          </motion.button>
        </div>
        {projects.length === 0 ? (
          <div className='px-4 py-2 font-sans text-sm italic text-stone-400'>No projects yet</div>
        ) : (
          projects.map((project) => (
            <motion.button
              key={project.id}
              onClick={() => onViewChange(`project-${project.id}`)}
              onDoubleClick={(e) => onEditProject(project, e)}
              onContextMenu={(e) => {
                setSelectedProject(project);
                handleProjectContextMenu(e);
              }}
              className={`w-full flex items-center justify-between px-4 py-2.5 rounded-md text-left transition-all border ${
                activeView === `project-${project.id}`
                  ? 'bg-nobel-gold/10 border-nobel-gold text-nobel-gold-dark'
                  : 'border-transparent text-stone-600 hover:bg-white/30'
              }`}
              whileHover={{ x: 3 }}
              transition={{ duration: 0.2 }}
              title='双击编辑或右键打开菜单'
            >
              <span className='font-sans text-sm font-medium'>{project.title}</span>
              <span className='text-xs text-stone-400'>
                {tasks.filter((t) => t.projectId === project.id && !t.completed).length}
              </span>
            </motion.button>
          ))
        )}
      </div>

      {/* Project Context Menu */}
      {projectContextMenu && selectedProject && (
        <ContextMenu
          x={projectContextMenu.x}
          y={projectContextMenu.y}
          onClose={closeProjectContextMenu}
          items={[
            {
              label: '编辑',
              icon: <PencilIcon className='w-4 h-4' />,
              onClick: () => {
                const fakeEvent = { stopPropagation: () => {} } as React.MouseEvent;
                onEditProject(selectedProject, fakeEvent);
              },
            },
            {
              divider: true,
              label: '',
              onClick: () => {},
            },
            {
              label: '删除',
              icon: <TrashIcon className='w-4 h-4' />,
              danger: true,
              onClick: () => onDeleteProject(selectedProject),
            },
          ]}
        />
      )}

      {/* Area Context Menu */}
      {areaContextMenu && selectedArea && (
        <ContextMenu
          x={areaContextMenu.x}
          y={areaContextMenu.y}
          onClose={closeAreaContextMenu}
          items={[
            {
              label: '编辑',
              icon: <PencilIcon className='w-4 h-4' />,
              onClick: () => {
                const fakeEvent = { stopPropagation: () => {} } as React.MouseEvent;
                onEditArea(selectedArea, fakeEvent);
              },
            },
            {
              divider: true,
              label: '',
              onClick: () => {},
            },
            {
              label: '删除',
              icon: <TrashIcon className='w-4 h-4' />,
              danger: true,
              onClick: () => onDeleteArea(selectedArea),
            },
          ]}
        />
      )}
    </>
  );
};

export default SidebarProjects;
