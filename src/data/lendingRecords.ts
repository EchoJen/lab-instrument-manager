import { LendingRecord } from '@/types';

export const lendingRecords: LendingRecord[] = [
  { id: 'lr-1', itemId: 'item-5', itemName: '扭力扳手', borrower: '陈工', borrowerId: 'u-6', lendTime: '2026-06-10 09:00', expectedReturnTime: '2026-06-20', actualReturnTime: '', status: 'lending', itemStatus: '正常', remark: '借用用于设备维护' },
  { id: 'lr-2', itemId: 'item-14', itemName: '水平仪', borrower: '孙工', borrowerId: 'u-7', lendTime: '2026-06-25 14:00', expectedReturnTime: '2026-06-30', actualReturnTime: '', status: 'lending', itemStatus: '正常', remark: '现场安装校准使用' },
  { id: 'lr-3', itemId: 'item-12', itemName: '数字万用表', borrower: '周工', borrowerId: 'u-8', lendTime: '2026-06-01 10:00', expectedReturnTime: '2026-06-05', actualReturnTime: '2026-06-04 16:00', status: 'returned', itemStatus: '正常', remark: '电路调试用' },
  { id: 'lr-4', itemId: 'item-4', itemName: '台虎钳', borrower: '吴工', borrowerId: 'u-9', lendTime: '2026-05-20 13:00', expectedReturnTime: '2026-05-25', actualReturnTime: '2026-05-24 11:00', status: 'returned', itemStatus: '正常', remark: '临时加工零件' },
  { id: 'lr-5', itemId: 'item-5', itemName: '扭力扳手', borrower: '郑工', borrowerId: 'u-10', lendTime: '2026-04-01 08:30', expectedReturnTime: '2026-04-03', actualReturnTime: '2026-04-02 17:00', status: 'returned', itemStatus: '正常', remark: '' },
];

export default lendingRecords;
