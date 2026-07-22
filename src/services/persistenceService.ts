/**
 * 数据持久化服务
 * 使用 localStorage 将运行时数据持久化，确保跨会话数据不丢失。
 *
 * 为什么直接使用 localStorage 而非 Taro.setStorageSync：
 * - 在 H5 预览/沙箱环境中，Taro 的 storage API 可能不可靠
 * - localStorage 在所有浏览器环境中稳定可用（同源策略内）
 * - 沙箱预览中可能跨域导致 Taro 的 storage 桥接失败
 */

// 存储键名
export const STORAGE_KEYS = {
  ITEMS: 'lab_data_items',
  STOCK_RECORDS: 'lab_data_stock_records',
  USAGE_RECORDS: 'lab_data_usage_records',
  LENDING_RECORDS: 'lab_data_lending_records',
  USERS: 'lab_data_users',
  DELETE_RECORDS: 'lab_data_delete_records',
  TODOS: 'lab_data_todos',
} as const;

// 数据版本号——每次不兼容变更时递增，自动触发旧数据清除
const DATA_VERSION_KEY = 'lab_data_version';
const CURRENT_DATA_VERSION = 2;

// 在模块加载时立即检查数据版本，确保早于所有其他服务模块的初始化
checkDataVersion();

const PREFIX = '[Persistence]';

/**
 * 获取 localStorage，兼容不同环境
 */
function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch (e) {
    console.warn(PREFIX, 'localStorage not available:', e);
  }
  return null;
}

/**
 * 持久化存储数据
 */
export function saveData<T>(key: string, data: T): boolean {
  const storage = getStorage();
  if (!storage) {
    console.warn(PREFIX, `Cannot save ${key}: no storage available`);
    return false;
  }
  try {
    const serialized = JSON.stringify(data);
    storage.setItem(key, serialized);
    console.log(PREFIX, `Saved ${key}: ${serialized.length} bytes, ${Array.isArray(data) ? data.length + ' items' : ''}`);
    return true;
  } catch (e) {
    console.error(PREFIX, `Failed to save ${key}:`, e);
    return false;
  }
}

/**
 * 读取持久化数据，若无则返回默认值
 */
export function loadData<T>(key: string, defaultData: T): T {
  const storage = getStorage();
  if (!storage) {
    console.warn(PREFIX, `Cannot load ${key}: no storage available`);
    return defaultData;
  }
  try {
    const raw = storage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as T;
      console.log(PREFIX, `Loaded ${key}: ${raw.length} bytes, ${Array.isArray(parsed) ? parsed.length + ' items' : ''}`);
      return parsed;
    }
    console.log(PREFIX, `No saved data for ${key}, using defaults`);
  } catch (e) {
    console.error(PREFIX, `Failed to load ${key}:`, e);
  }
  return defaultData;
}

/**
 * 移除持久化数据
 */
export function removeData(key: string): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(key);
  } catch (e) {
    console.error(PREFIX, `Failed to remove ${key}:`, e);
  }
}

/**
 * 合并持久化数据与默认数据
 * 将持久化中的新条目与默认数组合并（去重），而不是直接替换
 */
export function mergeWithSaved<T extends { id: string }>(saved: T[], defaults: T[]): T[] {
  if (!saved || !Array.isArray(saved) || saved.length === 0) return defaults;
  const savedMap = new Map(saved.map(s => [s.id, s]));
  const merged = [...defaults];
  const defaultIds = new Set(defaults.map(d => d.id));
  saved.forEach(s => {
    if (!defaultIds.has(s.id)) {
      merged.push(s);
    }
  });
  return merged.map(m => savedMap.get(m.id) || m);
}

/**
 * 清除所有持久化数据（用于数据库重置）
 */
export function clearAllData(): void {
  const storage = getStorage();
  if (!storage) return;
  Object.values(STORAGE_KEYS).forEach(key => {
    try { storage.removeItem(key); } catch (e) { /* ignore */ }
  });
  console.log(PREFIX, 'Cleared all persisted data');
}

/**
 * 检查并更新数据版本号
 * 如果存储的版本号与当前版本不匹配，则清除所有旧数据
 * 在 app 启动时调用
 */
export function checkDataVersion(): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    const storedVersion = storage.getItem(DATA_VERSION_KEY);
    if (storedVersion !== String(CURRENT_DATA_VERSION)) {
      console.log(PREFIX, `Data version mismatch: stored=${storedVersion}, current=${CURRENT_DATA_VERSION}, clearing stale data`);
      clearAllData();
      storage.setItem(DATA_VERSION_KEY, String(CURRENT_DATA_VERSION));
    }
  } catch (e) {
    console.error(PREFIX, 'Failed to check data version:', e);
  }
}
