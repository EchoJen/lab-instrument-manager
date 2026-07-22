import { StockRecord } from '@/types';

export const stockRecords: StockRecord[] = [
  { id: 'sr-1', itemId: 'item-7', itemName: 'PLA耗材', type: 'in', quantity: 10, operator: '王磊', operatorId: 'u-3', operationTime: '2026-06-01 09:30', purpose: '新批次采购入库', remark: '', receiptNo: 'RK-20260601-001' },
  { id: 'sr-2', itemId: 'item-7', itemName: 'PLA耗材', type: 'out', quantity: 2, operator: '王磊', operatorId: 'u-3', operationTime: '2026-06-05 14:20', purpose: '3D打印实验使用', remark: '打印结构件原型', receiptNo: 'CK-20260605-001' },
  { id: 'sr-3', itemId: 'item-9', itemName: 'A4打印纸', type: 'in', quantity: 20, operator: '刘梅', operatorId: 'u-5', operationTime: '2026-06-10 10:00', purpose: '新批次采购入库', remark: '', receiptNo: 'RK-20260610-001' },
  { id: 'sr-4', itemId: 'item-9', itemName: 'A4打印纸', type: 'out', quantity: 3, operator: '刘梅', operatorId: 'u-5', operationTime: '2026-06-15 16:40', purpose: '实验室资料打印', remark: '实验报告打印', receiptNo: 'CK-20260615-001' },
  { id: 'sr-5', itemId: 'item-15', itemName: '签字笔（黑色）', type: 'in', quantity: 60, operator: '刘梅', operatorId: 'u-5', operationTime: '2026-06-01 10:00', purpose: '新批次采购入库', remark: '', receiptNo: 'RK-20260601-002' },
  { id: 'sr-6', itemId: 'item-15', itemName: '签字笔（黑色）', type: 'out', quantity: 10, operator: '刘梅', operatorId: 'u-5', operationTime: '2026-06-20 09:00', purpose: '各工位配发', remark: '', receiptNo: 'CK-20260620-001' },
  { id: 'sr-7', itemId: 'item-8', itemName: 'PETG耗材', type: 'in', quantity: 5, operator: '王磊', operatorId: 'u-3', operationTime: '2026-05-15 11:00', purpose: '新批次采购入库', remark: '', receiptNo: 'RK-20260515-001' },
  { id: 'sr-8', itemId: 'item-8', itemName: 'PETG耗材', type: 'out', quantity: 2, operator: '王磊', operatorId: 'u-3', operationTime: '2026-06-18 15:30', purpose: '打印耐高温零件', remark: '机器人外壳件', receiptNo: 'CK-20260618-001' },
];

export default stockRecords;
