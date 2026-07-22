// ============================================
// 实验室物品管理系统 - 类型定义
// ============================================

// 用户角色
export type UserRole = 'admin' | 'user' | 'visitor';

// 用户信息
export interface User {
  id: string;
  name: string;
  password: string;
  avatar: string;
  role: UserRole;
  phone: string;
  email: string;
  department: string;
  createTime: string;
}

// 物品分类
export interface Category {
  id: string;
  name: string;
  icon: string;
  description: string;
  parentId: string | null;
  sortOrder: number;
  itemCount: number;
}

// 物品状态
export type ItemStatus = 'available' | 'in_use' | 'borrowed' | 'maintenance' | 'scrap';

// 物品信息
export interface Item {
  id: string;
  name: string;
  model: string;
  categoryId: string;
  categoryName: string;
  specification: string;
  purchaseDate: string;
  unitPrice: number;
  quantity: number;
  minQuantity: number;
  location: string;
  responsiblePerson: string;
  supplier: string;
  supplierPhone: string;
  warrantyPeriod: string;
  description: string;
  images: string[];
  status: ItemStatus;
  createTime: string;
  updateTime: string;
  // 创建者用户ID（用于登录状态与数据关联）
  createdBy?: string;
  // 耗材相关
  isConsumable: boolean;
  dailyUsage: number;
  // 设备相关
  isEquipment: boolean;
  wearParts: WearPart[];
}

// 出入库记录类型
export type StockType = 'in' | 'out';

// 出入库记录
export interface StockRecord {
  id: string;
  itemId: string;
  itemName: string;
  type: StockType;
  quantity: number;
  operator: string;
  operatorId: string;
  operationTime: string;
  purpose: string;
  remark: string;
  receiptNo: string;
}

// 使用记录
export interface UsageRecord {
  id: string;
  itemId: string;
  itemName: string;
  userId: string;
  userName: string;
  startTime: string;
  endTime: string;
  purpose: string;
  beforeStatus: string;
  afterStatus: string;
  remark: string;
}

// 借出记录
export interface LendingRecord {
  id: string;
  itemId: string;
  itemName: string;
  borrower: string;
  borrowerId: string;
  lendTime: string;
  expectedReturnTime: string;
  actualReturnTime: string;
  status: 'lending' | 'returned' | 'overdue';
  itemStatus: string;
  remark: string;
}

// 易损件
export interface WearPart {
  id: string;
  itemId: string;
  name: string;
  model: string;
  replaceCycle: number; // 更换周期（天）
  lastReplaceTime: string;
  nextReplaceTime: string;
  status: 'normal' | 'warning' | 'overdue';
  stock: number;
  minStock: number;
  remark: string;
}

// 统计数据
export interface Statistics {
  totalItems: number;
  totalCategories: number;
  availableItems: number;
  inUseItems: number;
  borrowedItems: number;
  lowStockItems: number;
  overdueLendings: number;
  monthlyStockIn: number;
  monthlyStockOut: number;
}

// 耗材分析
export interface ConsumableAnalysis {
  itemId: string;
  itemName: string;
  totalUsage: number;
  dailyAvg: number;
  weeklyAvg: number;
  monthlyAvg: number;
  stockLeft: number;
  minStock: number;
  predictedDaysLeft: number;
  status: 'normal' | 'warning' | 'critical';
}

// 图表数据
export interface ChartData {
  labels: string[];
  values: number[];
}

// 待办提醒项
export interface TodoItem {
  id: string;
  content: string;
  status: 'pending' | 'completed';
  createTime: string;
  completeTime?: string;
}
