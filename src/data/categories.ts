import { Category } from '@/types';

export const categories: Category[] = [
  { id: 'cat-1', name: '机械设备类', icon: '机械', description: '机械臂、滑轨模组、3D打印机等', parentId: null, sortOrder: 1, itemCount: 8 },
  { id: 'cat-2', name: '加工制造工具类', icon: '工具', description: '台虎钳、扳手、电钻、水平仪等', parentId: null, sortOrder: 2, itemCount: 12 },
  { id: 'cat-3', name: '实验耗材类', icon: '耗材', description: '3D打印机材料、A4纸、笔等', parentId: null, sortOrder: 3, itemCount: 15 },
  { id: 'cat-4', name: '生活用具类', icon: '生活', description: '扫帚、拖把、垃圾桶等', parentId: null, sortOrder: 4, itemCount: 6 },
  { id: 'cat-5', name: '电子测量类', icon: '测量', description: '万用表、示波器等', parentId: null, sortOrder: 5, itemCount: 5 },
];

export default categories;
