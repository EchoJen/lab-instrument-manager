import { Statistics, ChartData, ConsumableAnalysis } from '@/types';
import { items } from '@/data/items';
import { lendingRecords } from '@/data/lendingRecords';
import { stockRecords } from '@/data/stockRecords';
import { usageRecords } from '@/data/usageRecords';

// 实时计算统计数据（基于 items 数组当前状态）
export function computeDashboardStats(): Statistics {
  const totalItems = items.length;
  const categories = new Set(items.map(i => i.categoryName));
  const availableItems = items.filter(i => i.status === 'available').length;
  const inUseItems = items.filter(i => i.status === 'in_use').length;
  const borrowedItems = items.filter(i => i.status === 'borrowed').length;
  const lowStockItems = items.filter(i => i.minQuantity && i.quantity <= i.minQuantity).length;
  const overdueLendings = lendingRecords.filter(r => r.status === 'lending' || r.status === 'overdue').length;

  return {
    totalItems,
    totalCategories: categories.size,
    availableItems,
    inUseItems,
    borrowedItems,
    lowStockItems,
    overdueLendings,
    monthlyStockIn: stockRecords.filter(r => r.type === 'in').length,
    monthlyStockOut: stockRecords.filter(r => r.type === 'out').length,
  };
}

export function computeCategoryDistribution(): ChartData {
  const catMap: Record<string, number> = {};
  items.forEach(i => {
    catMap[i.categoryName] = (catMap[i.categoryName] || 0) + 1;
  });
  const labels = Object.keys(catMap);
  const values = labels.map(l => catMap[l]);
  return { labels, values };
}

export function computeMonthlyStock(): ChartData {
  const monthMap: Record<string, { in: number; out: number }> = {};
  // 近6个月
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    monthMap[key] = { in: 0, out: 0 };
  }
  stockRecords.forEach(r => {
    const month = r.operationTime.slice(0, 7);
    if (monthMap[month]) {
      if (r.type === 'in') monthMap[month].in += r.quantity;
      else monthMap[month].out += r.quantity;
    }
  });
  const labels = Object.keys(monthMap).map(k => k.slice(5) + '月');
  const values = Object.values(monthMap).map(v => v.in);
  return { labels, values };
}

export function computeUsageFrequency(): ChartData {
  const freqMap: Record<string, number> = {};
  usageRecords.forEach((r: any) => {
    freqMap[r.itemName] = (freqMap[r.itemName] || 0) + 1;
  });
  // 合并借出记录
  lendingRecords.forEach(r => {
    freqMap[r.itemName] = (freqMap[r.itemName] || 0) + 1;
  });
  const sorted = Object.entries(freqMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  return {
    labels: sorted.map(s => s[0]),
    values: sorted.map(s => s[1]),
  };
}

// 默认静态值（首次加载使用）
export const dashboardStats: Statistics = computeDashboardStats();
export const categoryDistribution: ChartData = computeCategoryDistribution();
export const monthlyStockChart: ChartData = computeMonthlyStock();
export const usageFrequency: ChartData = computeUsageFrequency();

export const consumableAnalysis: ConsumableAnalysis[] = [
  { itemId: 'item-7', itemName: 'PLA耗材', totalUsage: 12, dailyAvg: 0.3, weeklyAvg: 2.1, monthlyAvg: 9, stockLeft: 5, minStock: 5, predictedDaysLeft: 17, status: 'warning' },
  { itemId: 'item-8', itemName: 'PETG耗材', totalUsage: 5, dailyAvg: 0.2, weeklyAvg: 1.4, monthlyAvg: 6, stockLeft: 3, minStock: 3, predictedDaysLeft: 15, status: 'critical' },
  { itemId: 'item-9', itemName: 'A4打印纸', totalUsage: 35, dailyAvg: 1.5, weeklyAvg: 10.5, monthlyAvg: 45, stockLeft: 22, minStock: 5, predictedDaysLeft: 15, status: 'normal' },
  { itemId: 'item-15', itemName: '签字笔（黑色）', totalUsage: 45, dailyAvg: 2, weeklyAvg: 14, monthlyAvg: 60, stockLeft: 40, minStock: 20, predictedDaysLeft: 20, status: 'normal' },
];

export default {
  dashboardStats,
  categoryDistribution,
  monthlyStockChart,
  usageFrequency,
  consumableAnalysis,
};
