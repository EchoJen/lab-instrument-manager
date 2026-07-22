import { saveData, loadData, STORAGE_KEYS } from './persistenceService';

export interface DeleteRecord {
  id: string;
  type: 'item' | 'stock' | 'usage' | 'lending' | 'wearPart';
  targetId: string;
  targetName: string;
  operator: string;
  deleteTime: string;
  detail: string;
  restored: boolean;
}

// 模块初始化：从持久化加载删除记录
const persistedRecords = loadData<DeleteRecord[]>(STORAGE_KEYS.DELETE_RECORDS, []);
const deleteRecords: DeleteRecord[] = persistedRecords;
if (persistedRecords.length > 0) {
  saveData(STORAGE_KEYS.DELETE_RECORDS, deleteRecords);
}

export async function addDeleteRecord(record: Omit<DeleteRecord, 'id'>): Promise<DeleteRecord> {
  const newRecord: DeleteRecord = { ...record, id: 'del-' + Date.now() };
  deleteRecords.unshift(newRecord);
  saveData(STORAGE_KEYS.DELETE_RECORDS, deleteRecords);
  return newRecord;
}

export async function getDeleteRecords(): Promise<DeleteRecord[]> {
  return [...deleteRecords];
}

export async function restoreRecord(id: string): Promise<boolean> {
  const record = deleteRecords.find(r => r.id === id);
  if (record) {
    record.restored = true;
    saveData(STORAGE_KEYS.DELETE_RECORDS, deleteRecords);
    return true;
  }
  return false;
}

export async function permanentDelete(id: string): Promise<boolean> {
  const index = deleteRecords.findIndex(r => r.id === id);
  if (index >= 0) {
    deleteRecords.splice(index, 1);
    saveData(STORAGE_KEYS.DELETE_RECORDS, deleteRecords);
    return true;
  }
  return false;
}
