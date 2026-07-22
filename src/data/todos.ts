import { TodoItem } from '@/types';

export const defaultTodos: TodoItem[] = [
  { id: 'td-1', content: '检查实验器材库存，补充不足物品', status: 'pending', createTime: '2026-07-15' },
  { id: 'td-2', content: '提交本月实验室使用报告', status: 'pending', createTime: '2026-07-16' },
  { id: 'td-3', content: '联系供应商维修3D打印机', status: 'completed', createTime: '2026-07-10', completeTime: '2026-07-18' },
];

export default defaultTodos;
