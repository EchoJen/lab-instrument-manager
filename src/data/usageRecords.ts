import { UsageRecord } from '@/types';

export const usageRecords: UsageRecord[] = [
  { id: 'ur-1', itemId: 'item-3', itemName: '3D打印机', userId: 'u-3', userName: '王磊', startTime: '2026-06-20 09:00', endTime: '2026-06-20 17:30', purpose: '打印机器人关节连接件', beforeStatus: '正常', afterStatus: '正常', remark: '' },
  { id: 'ur-2', itemId: 'item-6', itemName: '电钻', userId: 'u-4', userName: '赵强', startTime: '2026-06-19 14:00', endTime: '2026-06-19 15:30', purpose: '安装实验台支架', beforeStatus: '正常', afterStatus: '正常', remark: '' },
  { id: 'ur-3', itemId: 'item-1', itemName: '六轴协作机械臂', userId: 'u-1', userName: '张伟', startTime: '2026-06-18 10:00', endTime: '2026-06-18 16:00', purpose: '抓取精度测试实验', beforeStatus: '正常', afterStatus: '正常', remark: '' },
  { id: 'ur-4', itemId: 'item-13', itemName: '数字示波器', userId: 'u-2', userName: '李明', startTime: '2026-06-17 09:30', endTime: '2026-06-17 11:30', purpose: '电路信号分析', beforeStatus: '正常', afterStatus: '正常', remark: '' },
  { id: 'ur-5', itemId: 'item-3', itemName: '3D打印机', userId: 'u-1', userName: '张伟', startTime: '2026-06-15 13:00', endTime: '2026-06-15 18:00', purpose: '打印传感器支架', beforeStatus: '正常', afterStatus: '正常', remark: '' },
];

export default usageRecords;
