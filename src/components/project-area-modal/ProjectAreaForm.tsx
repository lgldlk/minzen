/**
 * Project Area Form Component
 *
 * Form inputs for creating/editing projects and areas.
 */

import { Area } from '../../types';

interface ProjectAreaFormProps {
  title: string;
  notes: string;
  selectedAreaId?: string;
  isProject: boolean;
  areas: Area[];
  inputRef: React.RefObject<HTMLInputElement | null>;
  onTitleChange: (title: string) => void;
  onNotesChange: (notes: string) => void;
  onAreaChange: (areaId: string | undefined) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
}

const ProjectAreaForm: React.FC<ProjectAreaFormProps> = ({
  title,
  notes,
  selectedAreaId,
  isProject,
  areas,
  inputRef,
  onTitleChange,
  onNotesChange,
  onAreaChange,
  onKeyDown,
}) => {
  return (
    <>
      {/* Title */}
      <div className='mb-4'>
        <label className='block font-sans text-sm font-medium text-stone-700 mb-2'>名称</label>
        <input
          ref={inputRef}
          type='text'
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={isProject ? '项目名称' : '区域名称'}
          className='w-full px-4 py-3 font-sans text-base text-stone-900 placeholder:text-stone-400 bg-stone-50 border border-stone-200 rounded-lg outline-none focus:border-nobel-gold focus:ring-1 focus:ring-nobel-gold transition-colors'
          autoComplete='off'
        />
      </div>

      {/* Notes (Projects only) */}
      {isProject && (
        <div className='mb-4'>
          <label className='block font-sans text-sm font-medium text-stone-700 mb-2'>备注</label>
          <textarea
            value={notes}
            onChange={(e) => onNotesChange(e.target.value)}
            placeholder='可选备注'
            className='w-full px-4 py-3 font-sans text-sm text-stone-700 placeholder:text-stone-400 bg-stone-50 border border-stone-200 rounded-lg outline-none focus:border-nobel-gold focus:ring-1 focus:ring-nobel-gold resize-none transition-colors'
            rows={3}
          />
        </div>
      )}

      {/* Area Selector (Projects only) */}
      {isProject && areas.length > 0 && (
        <div className='mb-6'>
          <label className='block font-sans text-sm font-medium text-stone-700 mb-2'>所属区域</label>
          <select
            value={selectedAreaId || ''}
            onChange={(e) => onAreaChange(e.target.value || undefined)}
            className='w-full px-4 py-3 font-sans text-sm text-stone-700 bg-stone-50 border border-stone-200 rounded-lg outline-none focus:border-nobel-gold focus:ring-1 focus:ring-nobel-gold transition-colors appearance-none cursor-pointer'
          >
            <option value=''>无</option>
            {areas.map((area) => (
              <option key={area.id} value={area.id}>
                {area.title}
              </option>
            ))}
          </select>
        </div>
      )}
    </>
  );
};

export default ProjectAreaForm;
