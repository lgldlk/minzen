import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createTestStore } from '../../../test/helpers/storeHelpers.tsx';
import {
  expectDateToBeCloseToNow,
  expectTasksToBeSortedByPosition,
  expectTasksToHaveUniqueIds,
  expectTaskToBeCompleted,
  expectTaskToBeIncomplete,
} from '../../../test/helpers/assertions';
import { createMockTasks } from '../../../test/fixtures/tasks';
import type { TaskStatus } from '../../../types';

// Mock dependencies
vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock('../../../i18n', () => ({
  default: {
    t: (key: string) => key,
  },
}));

describe('TaskSlice', () => {
  let store: ReturnType<typeof createTestStore>;

  beforeEach(() => {
    store = createTestStore();
    vi.clearAllMocks();
  });

  describe('初始状态', () => {
    it('应该有空的任务数组', () => {
      const state = store.getState();
      expect(state.tasks).toEqual([]);
    });
  });

  describe('addTask', () => {
    it('应该成功添加新任务', () => {
      const newTask = {
        title: '买菜',
        notes: '买牛奶和鸡蛋',
        completed: false,
        status: 'inbox' as TaskStatus,
      };

      store.getState().addTask(newTask);

      const state = store.getState();
      expect(state.tasks).toHaveLength(1);
      expect(state.tasks[0].title).toBe('买菜');
      expect(state.tasks[0].notes).toBe('买牛奶和鸡蛋');
    });

    it('应该生成唯一的 ID', () => {
      store.getState().addTask({
        title: '任务1',
        completed: false,
        status: 'inbox',
      });

      store.getState().addTask({
        title: '任务2',
        completed: false,
        status: 'inbox',
      });

      const state = store.getState();
      expect(state.tasks[0].id).toBeDefined();
      expect(state.tasks[1].id).toBeDefined();
      expect(state.tasks[0].id).not.toBe(state.tasks[1].id);
      expectTasksToHaveUniqueIds(state.tasks);
    });

    it('应该自动设置 createdAt 时间戳', () => {
      store.getState().addTask({
        title: '测试任务',
        completed: false,
        status: 'inbox',
      });

      const state = store.getState();
      expect(state.tasks[0].createdAt).toBeDefined();
      expectDateToBeCloseToNow(state.tasks[0].createdAt);
    });

    it('应该按顺序分配 position', () => {
      store.getState().addTask({ title: '任务1', completed: false, status: 'inbox' });
      store.getState().addTask({ title: '任务2', completed: false, status: 'inbox' });
      store.getState().addTask({ title: '任务3', completed: false, status: 'inbox' });

      const state = store.getState();
      expect(state.tasks[0].position).toBe(0);
      expect(state.tasks[1].position).toBe(1);
      expect(state.tasks[2].position).toBe(2);
      expectTasksToBeSortedByPosition(state.tasks);
    });

    it('应该保留可选字段', () => {
      store.getState().addTask({
        title: '项目任务',
        completed: false,
        status: 'today',
        projectId: 'project-1',
        areaId: 'area-1',
        dueDate: new Date('2025-12-31').toISOString(),
        tags: [{ id: 'tag-1', name: '紧急', color: '#ef4444' }],
      });

      const state = store.getState();
      expect(state.tasks[0].projectId).toBe('project-1');
      expect(state.tasks[0].areaId).toBe('area-1');
      expect(state.tasks[0].dueDate).toBeDefined();
      expect(state.tasks[0].tags).toHaveLength(1);
    });
  });

  describe('updateTask', () => {
    it('应该更新现有任务', () => {
      // 先添加任务
      store.getState().addTask({
        title: '原始标题',
        completed: false,
        status: 'inbox',
      });

      const taskId = store.getState().tasks[0].id;

      // 更新任务
      store.getState().updateTask(taskId, {
        title: '更新后的标题',
        notes: '新增备注',
      });

      const state = store.getState();
      expect(state.tasks[0].title).toBe('更新后的标题');
      expect(state.tasks[0].notes).toBe('新增备注');
    });

    it('应该只更新指定的字段', () => {
      store.getState().addTask({
        title: '原始任务',
        notes: '原始备注',
        completed: false,
        status: 'inbox',
      });

      const taskId = store.getState().tasks[0].id;

      store.getState().updateTask(taskId, {
        title: '新标题',
      });

      const state = store.getState();
      expect(state.tasks[0].title).toBe('新标题');
      expect(state.tasks[0].notes).toBe('原始备注'); // 保持不变
    });

    it('更新不存在的任务时应该不产生错误', () => {
      store.getState().addTask({
        title: '任务',
        completed: false,
        status: 'inbox',
      });

      const initialCount = store.getState().tasks.length;

      // 尝试更新不存在的任务
      store.getState().updateTask('non-existent-id', { title: '新标题' });

      // 任务数量不应该改变
      expect(store.getState().tasks.length).toBe(initialCount);
    });

    it('应该能更新任务状态', () => {
      store.getState().addTask({
        title: '任务',
        completed: false,
        status: 'inbox',
      });

      const taskId = store.getState().tasks[0].id;

      store.getState().updateTask(taskId, {
        status: 'today',
      });

      expect(store.getState().tasks[0].status).toBe('today');
    });
  });

  describe('deleteTask', () => {
    it('应该删除指定任务', () => {
      store.getState().addTask({ title: '任务1', completed: false, status: 'inbox' });
      store.getState().addTask({ title: '任务2', completed: false, status: 'inbox' });

      const taskIdToDelete = store.getState().tasks[0].id;

      store.getState().deleteTask(taskIdToDelete);

      const state = store.getState();
      expect(state.tasks).toHaveLength(1);
      expect(state.tasks[0].title).toBe('任务2');
      expect(state.tasks.find((t) => t.id === taskIdToDelete)).toBeUndefined();
    });

    it('删除不存在的任务不应该产生错误', () => {
      store.getState().addTask({ title: '任务', completed: false, status: 'inbox' });

      const initialCount = store.getState().tasks.length;

      store.getState().deleteTask('non-existent-id');

      expect(store.getState().tasks.length).toBe(initialCount);
    });

    it('应该能删除所有任务', () => {
      const tasks = createMockTasks(5);
      store.setState({ tasks });

      tasks.forEach((task) => {
        store.getState().deleteTask(task.id);
      });

      expect(store.getState().tasks).toHaveLength(0);
    });
  });

  describe('toggleTask', () => {
    it('应该将未完成任务标记为已完成', () => {
      store.getState().addTask({
        title: '待完成任务',
        completed: false,
        status: 'today',
      });

      const taskId = store.getState().tasks[0].id;

      store.getState().toggleTask(taskId);

      const task = store.getState().tasks[0];
      expectTaskToBeCompleted(task);
      expectDateToBeCloseToNow(task.completedAt);
    });

    it('应该将已完成任务标记为未完成', () => {
      store.setState({
        tasks: [
          {
            id: 'test-1',
            title: '已完成任务',
            completed: true,
            status: 'inbox',
            position: 0,
            createdAt: new Date().toISOString(),
            completedAt: new Date().toISOString(),
          },
        ],
      });

      store.getState().toggleTask('test-1');

      const task = store.getState().tasks[0];
      expectTaskToBeIncomplete(task);
    });

    it('多次切换应该正确更新状态', () => {
      store.getState().addTask({
        title: '任务',
        completed: false,
        status: 'inbox',
      });

      const taskId = store.getState().tasks[0].id;

      // 第一次切换：未完成 -> 已完成
      store.getState().toggleTask(taskId);
      expect(store.getState().tasks[0].completed).toBe(true);

      // 第二次切换：已完成 -> 未完成
      store.getState().toggleTask(taskId);
      expect(store.getState().tasks[0].completed).toBe(false);

      // 第三次切换：未完成 -> 已完成
      store.getState().toggleTask(taskId);
      expect(store.getState().tasks[0].completed).toBe(true);
    });
  });

  describe('reorderTasks', () => {
    beforeEach(() => {
      // 添加测试任务
      const tasks = createMockTasks(5);
      store.setState({ tasks });
    });

    it('应该正确重新排序任务', () => {
      const taskIds = store.getState().tasks.map((t) => t.id);

      // 反转顺序
      const reversedIds = [...taskIds].reverse();

      store.getState().reorderTasks(reversedIds);

      const state = store.getState();
      reversedIds.forEach((id, index) => {
        const task = state.tasks.find((t) => t.id === id);
        expect(task?.position).toBe(index);
      });
    });

    it('应该保持所有任务', () => {
      const initialCount = store.getState().tasks.length;
      const taskIds = store.getState().tasks.map((t) => t.id);

      store.getState().reorderTasks(taskIds);

      expect(store.getState().tasks.length).toBe(initialCount);
    });

    it('应该处理部分任务的重新排序', () => {
      const allTaskIds = store.getState().tasks.map((t) => t.id);

      // 只重新排序前3个任务
      const partialIds = allTaskIds.slice(0, 3);

      store.getState().reorderTasks(partialIds);

      const state = store.getState();

      // 前3个任务应该有 position 0, 1, 2
      partialIds.forEach((id, index) => {
        const task = state.tasks.find((t) => t.id === id);
        expect(task?.position).toBe(index);
      });

      // 剩余任务应该在后面
      const remainingIds = allTaskIds.slice(3);
      remainingIds.forEach((id) => {
        const task = state.tasks.find((t) => t.id === id);
        expect(task?.position).toBeGreaterThanOrEqual(3);
      });
    });
  });

  describe('getTasksByStatus', () => {
    beforeEach(() => {
      // 添加不同状态的任务
      store.setState({
        tasks: [
          {
            id: '1',
            title: 'Inbox 任务 1',
            completed: false,
            status: 'inbox',
            position: 0,
            createdAt: new Date().toISOString(),
          },
          {
            id: '2',
            title: 'Today 任务',
            completed: false,
            status: 'today',
            position: 1,
            createdAt: new Date().toISOString(),
          },
          {
            id: '3',
            title: 'Inbox 任务 2',
            completed: false,
            status: 'inbox',
            position: 2,
            createdAt: new Date().toISOString(),
          },
          {
            id: '4',
            title: 'Upcoming 任务',
            completed: false,
            status: 'upcoming',
            position: 3,
            createdAt: new Date().toISOString(),
          },
          {
            id: '5',
            title: 'Inbox 已完成任务',
            completed: true,
            status: 'inbox',
            position: 4,
            createdAt: new Date().toISOString(),
            completedAt: new Date().toISOString(),
          },
        ],
      });
    });

    it('应该返回指定状态的未完成任务', () => {
      const inboxTasks = store.getState().getTasksByStatus('inbox');

      expect(inboxTasks).toHaveLength(2);
      inboxTasks.forEach((task) => {
        expect(task.status).toBe('inbox');
        expect(task.completed).toBe(false);
      });
    });

    it('应该过滤已完成的任务', () => {
      const inboxTasks = store.getState().getTasksByStatus('inbox');

      const completedTask = inboxTasks.find((t) => t.id === '5');
      expect(completedTask).toBeUndefined();
    });

    it('状态无匹配时应该返回空数组', () => {
      const somedayTasks = store.getState().getTasksByStatus('someday');

      expect(somedayTasks).toEqual([]);
    });
  });

  describe('getTasksByProject', () => {
    beforeEach(() => {
      store.setState({
        tasks: [
          {
            id: '1',
            title: '项目A任务1',
            completed: false,
            status: 'inbox',
            projectId: 'project-a',
            position: 0,
            createdAt: new Date().toISOString(),
          },
          {
            id: '2',
            title: '项目A任务2',
            completed: false,
            status: 'today',
            projectId: 'project-a',
            position: 1,
            createdAt: new Date().toISOString(),
          },
          {
            id: '3',
            title: '项目B任务',
            completed: false,
            status: 'inbox',
            projectId: 'project-b',
            position: 2,
            createdAt: new Date().toISOString(),
          },
          {
            id: '4',
            title: '无项目任务',
            completed: false,
            status: 'inbox',
            position: 3,
            createdAt: new Date().toISOString(),
          },
        ],
      });
    });

    it('应该返回指定项目的所有任务', () => {
      const projectATasks = store.getState().getTasksByProject('project-a');

      expect(projectATasks).toHaveLength(2);
      projectATasks.forEach((task) => {
        expect(task.projectId).toBe('project-a');
      });
    });

    it('应该包含已完成的项目任务', () => {
      store.getState().toggleTask('1');

      const projectATasks = store.getState().getTasksByProject('project-a');

      expect(projectATasks).toHaveLength(2);
      expect(projectATasks.some((t) => t.completed)).toBe(true);
    });

    it('项目不存在时应该返回空数组', () => {
      const tasks = store.getState().getTasksByProject('non-existent-project');

      expect(tasks).toEqual([]);
    });
  });

  describe('getTasksByArea', () => {
    beforeEach(() => {
      store.setState({
        tasks: [
          {
            id: '1',
            title: '工作任务1',
            completed: false,
            status: 'inbox',
            areaId: 'area-work',
            position: 0,
            createdAt: new Date().toISOString(),
          },
          {
            id: '2',
            title: '工作任务2',
            completed: false,
            status: 'today',
            areaId: 'area-work',
            position: 1,
            createdAt: new Date().toISOString(),
          },
          {
            id: '3',
            title: '个人任务',
            completed: false,
            status: 'inbox',
            areaId: 'area-personal',
            position: 2,
            createdAt: new Date().toISOString(),
          },
        ],
      });
    });

    it('应该返回指定区域的所有任务', () => {
      const workTasks = store.getState().getTasksByArea('area-work');

      expect(workTasks).toHaveLength(2);
      workTasks.forEach((task) => {
        expect(task.areaId).toBe('area-work');
      });
    });

    it('区域不存在时应该返回空数组', () => {
      const tasks = store.getState().getTasksByArea('non-existent-area');

      expect(tasks).toEqual([]);
    });
  });

  describe('并发操作', () => {
    it('应该正确处理快速连续的添加操作', () => {
      // 模拟快速连续添加5个任务
      for (let i = 0; i < 5; i++) {
        store.getState().addTask({
          title: `快速任务 ${i}`,
          completed: false,
          status: 'inbox',
        });
      }

      const state = store.getState();
      expect(state.tasks).toHaveLength(5);
      expectTasksToHaveUniqueIds(state.tasks);
      expectTasksToBeSortedByPosition(state.tasks);
    });

    it('应该正确处理快速连续的切换操作', () => {
      store.getState().addTask({
        title: '测试任务',
        completed: false,
        status: 'inbox',
      });

      const taskId = store.getState().tasks[0].id;

      // 快速切换10次
      for (let i = 0; i < 10; i++) {
        store.getState().toggleTask(taskId);
      }

      const task = store.getState().tasks[0];
      expect(task.completed).toBe(false); // 偶数次切换应该回到未完成状态
    });
  });

  describe('边缘情况', () => {
    it('应该处理空任务列表的查询', () => {
      expect(store.getState().getTasksByStatus('inbox')).toEqual([]);
      expect(store.getState().getTasksByProject('any-project')).toEqual([]);
      expect(store.getState().getTasksByArea('any-area')).toEqual([]);
    });

    it('应该处理大量任务', () => {
      const largeBatch = createMockTasks(1000, 'inbox');
      store.setState({ tasks: largeBatch });

      expect(store.getState().tasks).toHaveLength(1000);
      expectTasksToHaveUniqueIds(store.getState().tasks);
    });
  });
});
