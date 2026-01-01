/**
 * Relationship Filters Component
 *
 * Project, Area, and Tag filters with checkboxes.
 */

import { Project, Area, Tag } from '../../types';
import { FolderIcon, TagIcon } from '@heroicons/react/24/outline';

interface RelationshipFiltersProps {
  projects: Project[];
  areas: Area[];
  tags: Tag[];
  selectedProjectIds: string[];
  selectedAreaIds: string[];
  selectedTagIds: string[];
  onToggleProject: (projectId: string) => void;
  onToggleArea: (areaId: string) => void;
  onToggleTag: (tagId: string) => void;
}

const RelationshipFilters: React.FC<RelationshipFiltersProps> = ({
  projects,
  areas,
  tags,
  selectedProjectIds,
  selectedAreaIds,
  selectedTagIds,
  onToggleProject,
  onToggleArea,
  onToggleTag,
}) => {
  return (
    <>
      {/* Projects Filter */}
      {projects.length > 0 && (
        <div className='mb-6'>
          <div className='flex items-center gap-2 mb-3'>
            <FolderIcon className='w-5 h-5 text-stone-600' />
            <label className='font-sans text-sm font-semibold text-stone-700'>项目</label>
          </div>
          <div className='space-y-2 max-h-40 overflow-y-auto'>
            {projects.map((project) => (
              <label
                key={project.id}
                className='flex items-center gap-2 p-2 hover:bg-stone-100 rounded-lg cursor-pointer transition-colors'
              >
                <input
                  type='checkbox'
                  checked={selectedProjectIds.includes(project.id)}
                  onChange={() => onToggleProject(project.id)}
                  className='w-4 h-4 text-nobel-gold border-stone-300 rounded focus:ring-nobel-gold'
                />
                <span className='font-sans text-sm text-stone-800 flex-1'>{project.title}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Areas Filter */}
      {areas.length > 0 && (
        <div className='mb-6'>
          <div className='flex items-center gap-2 mb-3'>
            <FolderIcon className='w-5 h-5 text-stone-600' />
            <label className='font-sans text-sm font-semibold text-stone-700'>区域</label>
          </div>
          <div className='space-y-2 max-h-40 overflow-y-auto'>
            {areas.map((area) => (
              <label
                key={area.id}
                className='flex items-center gap-2 p-2 hover:bg-stone-100 rounded-lg cursor-pointer transition-colors'
              >
                <input
                  type='checkbox'
                  checked={selectedAreaIds.includes(area.id)}
                  onChange={() => onToggleArea(area.id)}
                  className='w-4 h-4 text-nobel-gold border-stone-300 rounded focus:ring-nobel-gold'
                />
                <span className='font-sans text-sm text-stone-800 flex-1'>{area.title}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Tags Filter */}
      {tags.length > 0 && (
        <div className='mb-6'>
          <div className='flex items-center gap-2 mb-3'>
            <TagIcon className='w-5 h-5 text-stone-600' />
            <label className='font-sans text-sm font-semibold text-stone-700'>标签</label>
          </div>
          <div className='flex flex-wrap gap-2'>
            {tags.map((tag) => (
              <button
                key={tag.id}
                onClick={() => onToggleTag(tag.id)}
                className={`px-3 py-1.5 rounded-lg font-sans text-sm transition-all ${
                  selectedTagIds.includes(tag.id)
                    ? 'text-cream font-semibold'
                    : 'bg-stone-200 text-stone-700 hover:bg-stone-300'
                }`}
                style={selectedTagIds.includes(tag.id) ? { backgroundColor: tag.color } : {}}
              >
                {tag.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
};

export default RelationshipFilters;
