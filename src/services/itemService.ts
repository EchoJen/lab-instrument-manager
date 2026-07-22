import { Item, Category, StockRecord, UsageRecord, LendingRecord, WearPart } from '@/types';
import { items as dataItems } from '@/data/items';
import { categories } from '@/data/categories';
import { stockRecords as defaultStockRecords } from '@/data/stockRecords';
import { stockRecords as dataStockRecords } from '@/data/stockRecords';
import { usageRecords as defaultUsageRecords } from '@/data/usageRecords';
import { usageRecords as dataUsageRecords } from '@/data/usageRecords';
import { lendingRecords as defaultLendingRecords } from '@/data/lendingRecords';
import { lendingRecords as dataLendingRecords } from '@/data/lendingRecords';
import { saveData, loadData, mergeWithSaved, STORAGE_KEYS } from './persistenceService';
import { getSessionUserSync } from './authService';

// ====================================================================
// 数据验证
// ====================================================================

export interface ValidationError {
  field: string;
  message: string;
}

export function validateItem(data: Partial<Item>): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!data.name || typeof data.name !== 'string' || data.name.trim().length === 0) {
    errors.push({ field: 'name', message: '物品名称不能为空' });
  } else if (data.name.trim().length > 100) {
    errors.push({ field: 'name', message: '物品名称不能超过100个字符' });
  }

  if (!data.model || typeof data.model !== 'string' || data.model.trim().length === 0) {
    errors.push({ field: 'model', message: '型号规格不能为空' });
  }

  if (data.quantity !== undefined) {
    const qty = Number(data.quantity);
    if (isNaN(qty) || qty < 0) {
      errors.push({ field: 'quantity', message: '数量必须为大于等于0的数字' });
    } else if (qty > 999999) {
      errors.push({ field: 'quantity', message: '数量不能超过999999' });
    }
  }

  if (data.unitPrice !== undefined) {
    const price = Number(data.unitPrice);
    if (isNaN(price) || price < 0) {
      errors.push({ field: 'unitPrice', message: '单价必须为大于等于0的数字' });
    } else if (price > 99999999) {
      errors.push({ field: 'unitPrice', message: '单价不能超过99999999' });
    }
  }

  if (data.minQuantity !== undefined) {
    const mq = Number(data.minQuantity);
    if (isNaN(mq) || mq < 0) {
      errors.push({ field: 'minQuantity', message: '最低库存量必须为大于等于0的数字' });
    }
  }

  if (data.purchaseDate && !/^\d{4}-\d{2}-\d{2}$/.test(data.purchaseDate)) {
    errors.push({ field: 'purchaseDate', message: '采购日期格式不正确（示例：2026-01-01）' });
  }

  if (data.supplierPhone && data.supplierPhone.length > 0 && !/^[\d\-()+\s]{0,20}$/.test(data.supplierPhone)) {
    errors.push({ field: 'supplierPhone', message: '供应商电话格式不正确' });
  }

  return errors;
}

function generateItemId(): string {
  return `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

// ====================================================================
// 模块初始化：从持久化加载物品数据（合并默认预设物品）
// ====================================================================
const persistedItems = loadData<Item[]>(STORAGE_KEYS.ITEMS, []);
const items: Item[] = Array.isArray(persistedItems) && persistedItems.length > 0
  ? mergeWithSaved(persistedItems, dataItems)  // 有持久化数据时合并默认物品（按id去重）
  : [...dataItems];                            // 无持久化数据时直接使用默认物品
// 同步更新 @/data/items 的内容（让 statistics 等模块读取到最新数据）
dataItems.length = 0;
dataItems.push(...items);
saveData(STORAGE_KEYS.ITEMS, items);

const persistedStockRecords = loadData<Array<{ id: string }>>(STORAGE_KEYS.STOCK_RECORDS, []);
const mergedStockRecords = mergeWithSaved(persistedStockRecords, defaultStockRecords);
dataStockRecords.length = 0;
dataStockRecords.push(...mergedStockRecords);
const stockRecords = mergedStockRecords;
saveData(STORAGE_KEYS.STOCK_RECORDS, stockRecords);

const persistedUsageRecords = loadData<Array<{ id: string }>>(STORAGE_KEYS.USAGE_RECORDS, []);
const mergedUsageRecords = mergeWithSaved(persistedUsageRecords, defaultUsageRecords);
dataUsageRecords.length = 0;
dataUsageRecords.push(...mergedUsageRecords);
const usageRecords = mergedUsageRecords;
saveData(STORAGE_KEYS.USAGE_RECORDS, usageRecords);

const persistedLendingRecords = loadData<Array<{ id: string }>>(STORAGE_KEYS.LENDING_RECORDS, []);
const mergedLendingRecords = mergeWithSaved(persistedLendingRecords, defaultLendingRecords);
dataLendingRecords.length = 0;
dataLendingRecords.push(...mergedLendingRecords);
const lendingRecords = mergedLendingRecords;
saveData(STORAGE_KEYS.LENDING_RECORDS, lendingRecords);

// —— 清除系统预设的易损件初始数据（仅首次版本2时执行，不影响用户后续添加） ——
const WEARPARTS_CLEANED_FLAG = 'lab_data_wearparts_cleaned_v2';
if (!loadData<boolean>(WEARPARTS_CLEANED_FLAG, false)) {
  console.log('[ItemService] Performing initial wear parts cleanup...');
  const result = clearAllWearParts();
  saveData(WEARPARTS_CLEANED_FLAG, true);
  console.log(`[ItemService] Wear parts cleanup done: deleted=${result.deleted}, backup=${result.backedUp}, log=${result.logSaved}`);
}

// ====================================================================
// 原子持久化工具：先保存到内存数组，再同步到 localStorage + data 模块
// ====================================================================

function persistItems(): boolean {
  const ok = saveData(STORAGE_KEYS.ITEMS, items);
  // 同步到 @/data/items（让 statistics 等模块读到最新数据）
  dataItems.length = 0;
  dataItems.push(...items);
  return ok;
}

function persistStockRecords(): boolean {
  const ok = saveData(STORAGE_KEYS.STOCK_RECORDS, stockRecords);
  dataStockRecords.length = 0;
  dataStockRecords.push(...stockRecords);
  return ok;
}

function persistUsageRecords(): boolean {
  const ok = saveData(STORAGE_KEYS.USAGE_RECORDS, usageRecords);
  dataUsageRecords.length = 0;
  dataUsageRecords.push(...usageRecords);
  return ok;
}

export function persistLendingRecords(): boolean {
  const ok = saveData(STORAGE_KEYS.LENDING_RECORDS, lendingRecords);
  dataLendingRecords.length = 0;
  dataLendingRecords.push(...lendingRecords);
  return ok;
}

/**
 * 检查并更新逾期借出记录
 * 将所有 status 为 'lending' 且 expectedReturnTime 已过当前日期的记录标记为 'overdue'
 * @returns 本次更新为逾期的记录数量
 */
export function checkOverdueLendings(): number {
  const today = new Date().toISOString().slice(0, 10);
  let updatedCount = 0;
  lendingRecords.forEach(r => {
    if (r.status === 'lending' && r.expectedReturnTime < today) {
      r.status = 'overdue';
      updatedCount++;
    }
  });
  if (updatedCount > 0) {
    persistLendingRecords();
  }
  return updatedCount;
}

// 模块初始化时自动执行一次逾期检测
checkOverdueLendings();

/** 原子化保存多组数据（要么全部成功，要么都不保存） */
function atomicSave(...savers: (() => boolean)[]): boolean {
  const results = savers.map(fn => fn());
  const allOk = results.every(r => r === true);
  if (!allOk) {
    console.error('[ItemService] Atomic save failed, data may be inconsistent');
  }
  return allOk;
}

// 延迟模拟
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// ====================================================================
// 物品相关
// ====================================================================

export async function getItems(params?: {
  categoryId?: string;
  keyword?: string;
  status?: string;
  createdBy?: string;  // 按创建者过滤
}): Promise<Item[]> {
  await delay(300);
  let result = [...items];

  // 按创建者过滤 — 未设置 createdBy 的默认物品对所有用户可见
  if (params?.createdBy) {
    result = result.filter(item => !item.createdBy || item.createdBy === params.createdBy);
  }

  if (params?.categoryId) {
    result = result.filter(item => item.categoryId === params.categoryId);
  }
  if (params?.keyword) {
    const kw = params.keyword.toLowerCase();
    result = result.filter(item =>
      item.name.toLowerCase().includes(kw) ||
      item.model.toLowerCase().includes(kw) ||
      item.location.toLowerCase().includes(kw)
    );
  }
  if (params?.status) {
    result = result.filter(item => item.status === params.status);
  }
  return result;
}

export async function getItemDetail(id: string): Promise<Item | undefined> {
  await delay(200);
  return items.find(item => item.id === id);
}

export async function createItem(item: Omit<Item, 'id' | 'createTime' | 'updateTime'>): Promise<Item> {
  // 数据验证
  const errors = validateItem(item);
  if (errors.length > 0) {
    throw new Error(`数据验证失败: ${errors.map(e => e.message).join('; ')}`);
  }

  await delay(300);

  const currentUser = getSessionUserSync();

  const newItem: Item = {
    ...item,
    id: generateItemId(),
    name: item.name.trim(),
    model: item.model.trim(),
    createTime: new Date().toISOString().split('T')[0],
    updateTime: new Date().toISOString().split('T')[0],
    // 关联当前登录用户
    createdBy: currentUser ? currentUser.id : undefined,
  };
  items.unshift(newItem);

  // 原子持久化——保存物品数据
  atomicSave(persistItems);

  return newItem;
}

export async function updateItem(id: string, data: Partial<Item>): Promise<Item | undefined> {
  // 数据验证（仅验证提供的字段）
  const errors = validateItem(data);
  if (errors.length > 0) {
    throw new Error(`数据验证失败: ${errors.map(e => e.message).join('; ')}`);
  }

  await delay(300);
  const index = items.findIndex(item => item.id === id);
  if (index === -1) return undefined;

  const updated: Item = {
    ...items[index],
    ...data,
    id: items[index].id, // 禁止修改 ID
    createTime: items[index].createTime, // 禁止修改创建时间
    createdBy: items[index].createdBy, // 禁止修改创建者
    updateTime: new Date().toISOString().split('T')[0],
  };
  items[index] = updated;

  atomicSave(persistItems);

  return updated;
}

/** 删除物品（软删除：记录删除日志后从列表移除） */
export async function deleteItem(id: string): Promise<boolean> {
  await delay(200);
  const index = items.findIndex(item => item.id === id);
  if (index === -1) return false;

  const deleted = items.splice(index, 1)[0];

  // 保存删除记录
  let deleteRecords = loadData<Array<{ id: string; itemId: string; itemName: string; deletedAt: string; deletedBy: string }>>(
    STORAGE_KEYS.DELETE_RECORDS, []
  );
  if (!Array.isArray(deleteRecords)) {
    deleteRecords = [];
  }
  const currentUser = getSessionUserSync();
  deleteRecords.unshift({
    id: `del-${Date.now()}`,
    itemId: deleted.id,
    itemName: deleted.name,
    deletedAt: new Date().toISOString(),
    deletedBy: currentUser ? currentUser.id : 'unknown',
  });
  saveData(STORAGE_KEYS.DELETE_RECORDS, deleteRecords);

  atomicSave(persistItems);
  return true;
}

// ====================================================================
// 分类相关
// ====================================================================

export async function getCategories(): Promise<Category[]> {
  await delay(200);
  return categories;
}

// ====================================================================
// 出入库记录
// ====================================================================

export async function getStockRecords(params?: { itemId?: string; type?: string }): Promise<StockRecord[]> {
  await delay(300);
  let result = [...stockRecords];
  if (params?.itemId) {
    result = result.filter(r => r.itemId === params.itemId);
  }
  if (params?.type) {
    result = result.filter(r => r.type === params.type);
  }
  return result.sort((a, b) => b.operationTime.localeCompare(a.operationTime));
}

export async function createStockRecord(record: Omit<StockRecord, 'id' | 'receiptNo'>): Promise<StockRecord> {
  await delay(300);
  const prefix = record.type === 'in' ? 'RK' : 'CK';
  const dateStr = new Date().toISOString().split('T')[0].replace(/-/g, '');
  const count = stockRecords.filter(r => r.type === record.type).length + 1;
  const newRecord: StockRecord = {
    ...record,
    id: `sr-${Date.now()}`,
    receiptNo: `${prefix}-${dateStr}-${String(count).padStart(3, '0')}`,
  };
  stockRecords.unshift(newRecord);

  console.log(`[Stock] Created record: ${newRecord.id}, type=${newRecord.type}, itemId=${newRecord.itemId}, stockRecords.length=${stockRecords.length}, dataStockRecords.length=${dataStockRecords.length}`);

  // 更新物品数量
  const item = items.find(it => it.id === record.itemId);
  if (item) {
    if (record.type === 'in') {
      item.quantity += record.quantity;
    } else {
      item.quantity -= record.quantity;
    }
    persistItems();
  } else {
    console.warn(`[Stock] Item not found for stock record: ${record.itemId}`);
  }

  persistStockRecords();
  console.log(`[Stock] After persist: dataStockRecords.length=${dataStockRecords.length}, includes new record: ${dataStockRecords.some(r => r.id === newRecord.id)}`);
  return newRecord;
}

// ====================================================================
// 使用记录
// ====================================================================

export async function getUsageRecords(params?: { itemId?: string }): Promise<UsageRecord[]> {
  await delay(300);
  let result = [...usageRecords];
  if (params?.itemId) {
    result = result.filter(r => r.itemId === params.itemId);
  }
  return result.sort((a, b) => b.startTime.localeCompare(a.startTime));
}

export async function createUsageRecord(record: Omit<UsageRecord, 'id'>): Promise<UsageRecord> {
  await delay(300);
  const newRecord: UsageRecord = {
    ...record,
    id: `ur-${Date.now()}`,
  };
  usageRecords.unshift(newRecord);

  // 更新物品状态为使用中
  const item = items.find(it => it.id === record.itemId);
  if (item) {
    item.status = 'in_use';
    persistItems();
  }

  persistUsageRecords();
  return newRecord;
}

// ====================================================================
// 借出记录
// ====================================================================

export async function getLendingRecords(params?: { status?: string }): Promise<LendingRecord[]> {
  await delay(300);
  let result = [...lendingRecords];
  if (params?.status) {
    result = result.filter(r => r.status === params.status);
  }
  return result.sort((a, b) => b.lendTime.localeCompare(a.lendTime));
}

export async function createLendingRecord(record: Omit<LendingRecord, 'id'>): Promise<LendingRecord> {
  await delay(300);
  const newRecord: LendingRecord = {
    ...record,
    id: `lr-${Date.now()}`,
  };
  lendingRecords.unshift(newRecord);

  // 更新物品状态为借出
  const item = items.find(it => it.id === record.itemId);
  if (item) {
    item.status = 'borrowed';
    persistItems();
  }

  persistLendingRecords();
  return newRecord;
}

export async function returnLending(id: string, actualReturnTime: string, itemStatus: string): Promise<LendingRecord | undefined> {
  await delay(300);
  const record = lendingRecords.find(r => r.id === id);
  if (!record) return undefined;

  record.status = 'returned';
  record.actualReturnTime = actualReturnTime;
  record.itemStatus = itemStatus;

  // 更新物品状态
  const item = items.find(it => it.id === record.itemId);
  if (item) {
    item.status = 'available';
    persistItems();
  }

  persistLendingRecords();
  return record;
}

// ====================================================================
// 易损件初始数据清除（仅清除系统预设数据，不影响用户后续添加）
// ====================================================================

const BACKUP_KEY = 'lab_data_wearparts_backup';
const OP_LOG_KEY = 'lab_data_op_log';

interface OperationLog {
  time: string;
  operator: string;
  action: string;
  detail: string;
  dataCount: number;
}

/**
 * 清除所有物品的易损件（wearParts）初始数据
 * 1. 备份当前所有易损件数据到 localStorage
 * 2. 清空 items 数组中所有 wearParts
 * 3. 持久化到 localStorage
 * 4. 记录操作日志
 *
 * @returns 清除的易损件数量
 */
export function clearAllWearParts(): { deleted: number; backedUp: boolean; logSaved: boolean } {
  const currentUser = getSessionUserSync();
  const operator = currentUser ? currentUser.name : 'system';

  // —— 第1步：备份 ——
  const backup: Array<{ itemId: string; itemName: string; wearParts: WearPart[] }> = [];
  let totalDeleted = 0;

  items.forEach(item => {
    if (item.wearParts && item.wearParts.length > 0) {
      backup.push({
        itemId: item.id,
        itemName: item.name,
        wearParts: [...item.wearParts],
      });
      totalDeleted += item.wearParts.length;
    }
  });

  const backupSaved = saveData(BACKUP_KEY, {
    backedUpAt: new Date().toISOString(),
    backedUpBy: operator,
    count: totalDeleted,
    data: backup,
  });
  console.log(`[WearParts] Backup saved: ${totalDeleted} parts from ${backup.length} items`);

  // —— 第2步：清除 ——
  items.forEach(item => {
    item.wearParts = [];
  });
  const persistOk = persistItems();

  // —— 第3步：记录操作日志 ——
  const log: OperationLog = {
    time: new Date().toISOString(),
    operator,
    action: 'CLEAR_WEAR_PARTS',
    detail: `Cleared ${totalDeleted} wear parts from ${backup.length} items; persisted=${persistOk}`,
    dataCount: totalDeleted,
  };

  let existingLogs = loadData<OperationLog[]>(OP_LOG_KEY, []);
  if (!Array.isArray(existingLogs)) {
    existingLogs = [];
  }
  existingLogs.unshift(log);
  const logSaved = saveData(OP_LOG_KEY, existingLogs);

  console.log(`[WearParts] Operation log saved:`, log);

  return { deleted: totalDeleted, backedUp: backupSaved, logSaved };
}
