/**
 * 待办提醒服务
 * 提供标准的 CRUD 操作，数据通过 localStorage 持久化
 */
import { TodoItem } from '@/types';
import { saveData, loadData, STORAGE_KEYS } from './persistenceService';
import { defaultTodos } from '@/data/todos';

// 从持久化加载数据，若无则使用默认数据
const persistedTodos = loadData<TodoItem[]>(STORAGE_KEYS.TODOS, []);
const todos: TodoItem[] = Array.isArray(persistedTodos) && persistedTodos.length > 0
  ? persistedTodos
  : [...defaultTodos.map(t => ({ ...t }))];

// 首次加载时保存默认数据
if (!Array.isArray(persistedTodos) || persistedTodos.length === 0) {
  saveData(STORAGE_KEYS.TODOS, todos);
}

/** 持久化待办数据到 localStorage */
function persistTodos(): void {
  saveData(STORAGE_KEYS.TODOS, todos);
}

/** 获取所有待办提醒（默认按创建时间降序，已完成项排在末尾） */
export function getTodos(): TodoItem[] {
  return [...todos].sort((a, b) => {
    // 未完成的排在前面
    if (a.status !== b.status) {
      return a.status === 'pending' ? -1 : 1;
    }
    // 同状态按创建时间降序
    return b.createTime.localeCompare(a.createTime);
  });
}

/** 获取未完成的待办提醒 */
export function getPendingTodos(): TodoItem[] {
  return todos.filter(t => t.status === 'pending');
}

/** 新增待办提醒 */
export function addTodo(content: string): TodoItem {
  const now = new Date();
  const todo: TodoItem = {
    id: `td-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    content: content.trim(),
    status: 'pending',
    createTime: now.toISOString().slice(0, 10),
  };
  todos.unshift(todo);
  persistTodos();
  return todo;
}

/** 修改待办提醒内容 */
export function updateTodo(id: string, content: string): boolean {
  const todo = todos.find(t => t.id === id);
  if (!todo) return false;
  todo.content = content.trim();
  persistTodos();
  return true;
}

/** 切换待办完成状态（未完成 ↔ 已完成），返回新状态 */
export function toggleTodo(id: string): 'pending' | 'completed' | null {
  const todo = todos.find(t => t.id === id);
  if (!todo) return null;
  if (todo.status === 'pending') {
    todo.status = 'completed';
    todo.completeTime = new Date().toISOString().slice(0, 10);
  } else {
    todo.status = 'pending';
    delete todo.completeTime;
  }
  persistTodos();
  return todo.status;
}

/** 删除待办提醒 */
export function deleteTodo(id: string): boolean {
  const idx = todos.findIndex(t => t.id === id);
  if (idx === -1) return false;
  todos.splice(idx, 1);
  persistTodos();
  return true;
}
