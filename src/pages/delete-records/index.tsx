import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import { DeleteRecord as DeleteRecordType, getDeleteRecords, restoreRecord, permanentDelete } from '@/services/deleteService';

const typeLabels: Record<string, string> = {
  item: '物品', stock: '出入库', usage: '使用记录', lending: '借出记录', wearPart: '易损件',
};

const DeleteRecordsPage: React.FC = () => {
  const [records, setRecords] = useState<DeleteRecordType[]>([]);
  const [activeFilter, setActiveFilter] = useState<string>('all');

  useEffect(() => {
    const load = async () => {
      const data = await getDeleteRecords();
      setRecords(data);
    };
    load();
  }, []);

  const filteredRecords = activeFilter === 'all' ? records : records.filter(r => r.type === activeFilter);

  const handleViewDetail = (record: DeleteRecordType) => {
    Taro.showModal({
      title: '删除详情',
      content: `对象: ${record.targetName}\n类型: ${typeLabels[record.type] || record.type}\n操作人: ${record.operator}\n时间: ${record.deleteTime}\n详情: ${record.detail}\n状态: ${record.restored ? '已还原' : '已删除'}`,
      confirmText: '关闭',
    });
  };

  const handleRestore = (record: DeleteRecordType) => {
    Taro.showModal({
      title: '确认还原',
      content: `确定要还原"${record.targetName}"吗？`,
      success: async (res) => {
        if (res.confirm) {
          await restoreRecord(record.id);
          setRecords(prev => prev.map(r => r.id === record.id ? { ...r, restored: true } : r));
          Taro.showToast({ title: '已还原', icon: 'success' });
        }
      }
    });
  };

  const handlePermanentDelete = (record: DeleteRecordType) => {
    Taro.showModal({
      title: '确认永久删除',
      content: `确定要永久删除"${record.targetName}"的删除记录吗？此操作不可恢复。`,
      success: async (res) => {
        if (res.confirm) {
          await permanentDelete(record.id);
          setRecords(prev => prev.filter(r => r.id !== record.id));
          Taro.showToast({ title: '已永久删除', icon: 'success' });
        }
      }
    });
  };

  return (
    <View className={styles.container}>
      <View className={styles.headerInfo}>
        <Text className={styles.headerText}>删除记录 · 共 {records.length} 条</Text>
      </View>

      <ScrollView className={styles.filterBar} scrollX showScrollbar={false}>
        <View className={styles.filterList}>
          {[{ key: 'all', label: '全部' }, { key: 'item', label: '物品' }, { key: 'stock', label: '出入库' }, { key: 'usage', label: '使用' }, { key: 'lending', label: '借出' }, { key: 'wearPart', label: '易损件' }].map(f => (
            <View key={f.key} className={`${styles.filterItem} ${activeFilter === f.key ? styles.filterActive : ''}`} onClick={() => setActiveFilter(f.key)}>
              <Text className={styles.filterText}>{f.label}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <ScrollView className={styles.list} scrollY>
        {filteredRecords.length === 0 ? (
          <View className={styles.emptyState}>
            <Text style={{ fontSize: '48rpx' }}>🗑️</Text>
            <Text className={styles.emptyText}>暂无删除记录</Text>
          </View>
        ) : filteredRecords.map(record => (
          <View key={record.id} className={styles.recordCard}>
            <View className={styles.recordHeader}>
              <View className={styles.recordTypeBadge}>{typeLabels[record.type] || record.type}</View>
              {record.restored && <Text className={styles.restoredTag}>已还原</Text>}
            </View>
            <View className={styles.recordBody}>
              <Text className={styles.recordName}>{record.targetName}</Text>
              <Text className={styles.recordDetail}>{record.detail}</Text>
              <Text className={styles.recordTime}>{record.operator} · {record.deleteTime}</Text>
            </View>
            <View className={styles.recordActions}>
              <View className={styles.actionBtn} onClick={() => handleViewDetail(record)}>
                <Text style={{ color: '#165dff', fontSize: '24rpx' }}>查看详情</Text>
              </View>
              {!record.restored && (
                <View className={styles.actionBtn} onClick={() => handleRestore(record)}>
                  <Text style={{ color: '#00b42a', fontSize: '24rpx' }}>还原</Text>
                </View>
              )}
              <View className={styles.actionBtn} onClick={() => handlePermanentDelete(record)}>
                <Text style={{ color: '#f53f3f', fontSize: '24rpx' }}>永久删除</Text>
              </View>
            </View>
          </View>
        ))}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

export default DeleteRecordsPage;
