/**
 * Project Area Actions Component
 *
 * Footer with delete and submit buttons.
 */

import { TrashIcon } from '@heroicons/react/24/outline';

interface ProjectAreaActionsProps {
  isEdit: boolean;
  showDeleteConfirm: boolean;
  canSubmit: boolean;
  onDelete: () => void;
  onToggleDeleteConfirm: () => void;
  onCancel: () => void;
}

const ProjectAreaActions: React.FC<ProjectAreaActionsProps> = ({
  isEdit,
  showDeleteConfirm,
  canSubmit,
  onDelete,
  onToggleDeleteConfirm,
  onCancel,
}) => {
  return (
    <div className='flex items-center justify-between'>
      {/* Delete Button (Edit mode only) */}
      {isEdit ? (
        showDeleteConfirm ? (
          <div className='flex items-center gap-2'>
            <span className='font-sans text-sm text-stone-600'>确定删除?</span>
            <button
              type='button'
              onClick={onDelete}
              className='px-3 py-1.5 font-sans text-sm font-medium text-white bg-alert-red rounded-md hover:bg-red-600 transition-colors'
            >
              删除
            </button>
            <button
              type='button'
              onClick={onToggleDeleteConfirm}
              className='px-3 py-1.5 font-sans text-sm font-medium text-stone-600 hover:text-stone-900 transition-colors'
            >
              取消
            </button>
          </div>
        ) : (
          <button
            type='button'
            onClick={onToggleDeleteConfirm}
            className='flex items-center gap-2 px-3 py-1.5 font-sans text-sm text-stone-500 hover:text-alert-red transition-colors'
          >
            <TrashIcon className='w-4 h-4' />
            删除
          </button>
        )
      ) : (
        <div />
      )}

      {/* Submit Button */}
      <div className='flex items-center gap-3'>
        <button type='button' onClick={onCancel} className='btn-ghost'>
          取消
        </button>
        <button
          type='submit'
          disabled={!canSubmit}
          className={`btn-primary ${!canSubmit ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isEdit ? '保存' : '创建'}
        </button>
      </div>
    </div>
  );
};

export default ProjectAreaActions;
