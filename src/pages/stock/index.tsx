import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import styles from './index.module.scss';
import { StockRecord, UsageRecord, LendingRecord } from '@/types';
import { getStockRecords, getUsageRecords, getLendingRecords } from '@/services/itemService';

type TabType = 'stock' | 'usage' | 'lending';

const StockPage: React.FC = () => {
  const [tab, setTab] = useState<TabType>('stock');
  const [activeStockType, setActiveStockType] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  // 从服务层加载的数据状态
  const [stockRecords, setStockRecords] = useState<StockRecord[]>([]);
  const [usageRecords, setUsageRecords] = useState<UsageRecord[]>([]);
  const [lendingRecords, setLendingRecords] = useState<LendingRecord[]>([]);
  const [filteredStock, setFilteredStock] = useState<StockRecord[]>([]);

  const tabs: { key: TabType; label: string }[] = [
    { key: 'stock', label: '出入库' },
    { key: 'usage', label: '使用记录' },
    { key: 'lending', label: '借出记录' },
  ];

  // 统一加载所有数据（各数据源独立容错）
  const loadAllData = useCallback(async () => {
    setLoading(true);
    // 用 allSettled 确保单个数据源失败不影响其他数据源
    const results = await Promise.allSettled([
      getStockRecords(),
      getUsageRecords(),
      getLendingRecords(),
    ]);
    const [stockResult, usageResult, lendingResult] = results;

    // 分别处理每个数据源的结果
    const records = stockResult.status === 'fulfilled' ? stockResult.value : [];
    const usages = usageResult.status === 'fulfilled' ? usageResult.value : [];
    const lendings = lendingResult.status === 'fulfilled' ? lendingResult.value : [];

    if (stockResult.status === 'rejected') {
      console.error('[StockPage] Failed to load stock records:', stockResult.reason);
    }
    if (usageResult.status === 'rejected') {
      console.error('[StockPage] Failed to load usage records:', usageResult.reason);
    }
    if (lendingResult.status === 'rejected') {
      console.error('[StockPage] Failed to load lending records:', lendingResult.reason);
    }

    console.log(`[StockPage] Loaded: ${records.length} stock, ${usages.length} usage, ${lendings.length} lending`);
    setStockRecords(records);
    setUsageRecords(usages);
    setLendingRecords(lendings);
    // 根据当前筛选条件更新 filteredStock
    setFilteredStock(
      activeStockType === 'all'
        ? records
        : records.filter(r => r.type === activeStockType)
    );
    setLoading(false);
  }, [activeStockType]);

  // 每次页面显示时刷新数据
  useDidShow(() => {
    loadAllData();
  });

  // 筛选条件变化时重新过滤
  useEffect(() => {
    setFilteredStock(
      activeStockType === 'all'
        ? stockRecords
        : stockRecords.filter(r => r.type === activeStockType)
    );
  }, [activeStockType, stockRecords]);

  const overdueLendings = lendingRecords.filter(r => r.status === 'lending' || r.status === 'overdue');

  // 删除出入库记录
  const handleDeleteStockRecord = (record: StockRecord) => {
    Taro.showModal({
      title: '确认删除',
      content: `确定要删除这条${record.type === 'in' ? '入库' : '出库'}记录吗？`,
      success: (res) => {
        if (res.confirm) {
          setFilteredStock(prev => prev.filter(r => r.id !== record.id));
          setStockRecords(prev => prev.filter(r => r.id !== record.id));
          Taro.showToast({ title: '已删除', icon: 'success' });
        }
      },
    });
  };

  return (
    <View className={styles.container}>
      <View className={styles.tabs}>
        {tabs.map((t) => (
          <View
            key={t.key}
            className={`${styles.tab} ${tab === t.key ? styles.tabActive : ''}`}
            onClick={() => setTab(t.key)}
          >
            <Text className={styles.tabText}>{t.label}</Text>
            {tab === t.key && <View className={styles.tabIndicator} />}
          </View>
        ))}
      </View>

      <ScrollView className={styles.content} scrollY>
        {loading && (
          <View style={{ padding: '40rpx', textAlign: 'center' }}>
            <Text style={{ color: '#86909c' }}>加载中...</Text>
          </View>
        )}

        {!loading && tab === 'stock' && (
          <>
            <View className={styles.filterBar}>
              <View className={styles.filterTabs}>
                <Text
                  className={`${styles.filterTab} ${activeStockType === 'all' ? styles.filterTabActive : ''}`}
                  onClick={() => setActiveStockType('all')}
                >全部</Text>
                <Text
                  className={`${styles.filterTab} ${activeStockType === 'in' ? styles.filterTabActive : ''}`}
                  onClick={() => setActiveStockType('in')}
                >入库</Text>
                <Text
                  className={`${styles.filterTab} ${activeStockType === 'out' ? styles.filterTabActive : ''}`}
                  onClick={() => setActiveStockType('out')}
                >出库</Text>
              </View>
              <View className={styles.filterActions}>
                <Text className={styles.addBtn} onClick={() => Taro.navigateTo({ url: '/pages/stock-in/index' })}>＋入库</Text>
                <Text className={styles.addBtn} onClick={() => Taro.navigateTo({ url: '/pages/stock-out/index' })}>－出库</Text>
              </View>
            </View>

            {filteredStock.length === 0 && (
              <View style={{ padding: '80rpx 40rpx', textAlign: 'center' }}>
                <Text style={{ color: '#c9cdd4', fontSize: '32rpx' }}>暂无出入库记录</Text>
                <View style={{ marginTop: '20rpx' }}>
                  <Text style={{ color: '#86909c', fontSize: '26rpx' }}>点击「＋入库」或「－出库」添加记录</Text>
                </View>
              </View>
            )}

            {filteredStock.map((record) => (
              <View key={record.id} className={styles.recordCard}>
                <View className={styles.recordHeader}>
                  <View className={`${styles.recordType} ${record.type === 'in' ? styles.typeIn : styles.typeOut}`}>
                    {record.type === 'in' ? '入库' : '出库'}
                  </View>
                  <View style={{ display: 'flex', alignItems: 'center' }}>
                    <Text className={styles.receiptNo}>#{record.receiptNo}</Text>
                    <View className={styles.deleteBtn} onClick={() => handleDeleteStockRecord(record)}>
                      <Text style={{ color: '#f53f3f', fontSize: '24rpx' }}>删除</Text>
                    </View>
                  </View>
                </View>
                <View className={styles.recordBody}>
                  <View className={styles.recordRow}>
                    <Text className={styles.recordLabel}>物品</Text>
                    <Text className={styles.recordValue}>{record.itemName}</Text>
                  </View>
                  <View className={styles.recordRow}>
                    <Text className={styles.recordLabel}>数量</Text>
                    <Text className={`${styles.recordValue} ${record.type === 'in' ? styles.valueIn : styles.valueOut}`}>
                      {record.type === 'in' ? '+' : '-'}{record.quantity}
                    </Text>
                  </View>
                  <View className={styles.recordRow}>
                    <Text className={styles.recordLabel}>操作人</Text>
                    <Text className={styles.recordValue}>{record.operator}</Text>
                  </View>
                  <View className={styles.recordRow}>
                    <Text className={styles.recordLabel}>时间</Text>
                    <Text className={styles.recordValue}>{record.operationTime}</Text>
                  </View>
                  {record.purpose && (
                    <View className={styles.recordRow}>
                      <Text className={styles.recordLabel}>用途</Text>
                      <Text className={styles.recordValue}>{record.purpose}</Text>
                    </View>
                  )}
                </View>
              </View>
            ))}
          </>
        )}

        {!loading && tab === 'usage' && (
          <>
            <View className={styles.filterBar}>
              <Text className={styles.sectionNote}>使用记录共 {usageRecords.length} 条</Text>
            </View>
            {usageRecords.length === 0 && (
              <View style={{ padding: '80rpx 40rpx', textAlign: 'center' }}>
                <Text style={{ color: '#c9cdd4', fontSize: '32rpx' }}>暂无使用记录</Text>
              </View>
            )}
            {usageRecords.map((record) => (
              <View key={record.id} className={styles.recordCard}>
                <View className={styles.recordBody}>
                  <View className={styles.recordRow}>
                    <Text className={styles.recordLabel}>物品</Text>
                    <Text className={styles.recordValue}>{record.itemName}</Text>
                  </View>
                  <View className={styles.recordRow}>
                    <Text className={styles.recordLabel}>使用人</Text>
                    <Text className={styles.recordValue}>{record.userName}</Text>
                  </View>
                  <View className={styles.recordRow}>
                    <Text className={styles.recordLabel}>开始</Text>
                    <Text className={styles.recordValue}>{record.startTime}</Text>
                  </View>
                  <View className={styles.recordRow}>
                    <Text className={styles.recordLabel}>结束</Text>
                    <Text className={styles.recordValue}>{record.endTime}</Text>
                  </View>
                  <View className={styles.recordRow}>
                    <Text className={styles.recordLabel}>目的</Text>
                    <Text className={styles.recordValue}>{record.purpose}</Text>
                  </View>
                  <View className={styles.recordRow}>
                    <Text className={styles.recordLabel}>状态变化</Text>
                    <Text className={styles.recordValue}>{record.beforeStatus} → {record.afterStatus}</Text>
                  </View>
                </View>
              </View>
            ))}
          </>
        )}

        {!loading && tab === 'lending' && (
          <>
            <View className={styles.filterBar}>
              <Text className={styles.sectionNote}>
                当前借出 {lendingRecords.filter(r => r.status === 'lending').length} 件
                {overdueLendings.length > 0 && `，逾期 ${overdueLendings.length} 件`}
              </Text>
              <Text className={styles.addBtn} onClick={() => Taro.navigateTo({ url: '/pages/lending-form/index' })}>＋借出</Text>
            </View>
            {lendingRecords.length === 0 && (
              <View style={{ padding: '80rpx 40rpx', textAlign: 'center' }}>
                <Text style={{ color: '#c9cdd4', fontSize: '32rpx' }}>暂无借出记录</Text>
              </View>
            )}
            {lendingRecords.map((record) => (
              <View key={record.id} className={styles.recordCard}>
                <View className={styles.recordHeader}>
                  <View className={`${styles.recordType} ${record.status === 'returned' ? styles.typeIn : styles.typeOut}`}>
                    {record.status === 'lending' ? '借出中' : record.status === 'overdue' ? '已逾期' : '已归还'}
                  </View>
                  <Text className={styles.receiptNo}>{record.itemName}</Text>
                </View>
                <View className={styles.recordBody}>
                  <View className={styles.recordRow}>
                    <Text className={styles.recordLabel}>借用人</Text>
                    <Text className={styles.recordValue}>{record.borrower}</Text>
                  </View>
                  <View className={styles.recordRow}>
                    <Text className={styles.recordLabel}>借出时间</Text>
                    <Text className={styles.recordValue}>{record.lendTime}</Text>
                  </View>
                  <View className={styles.recordRow}>
                    <Text className={styles.recordLabel}>预计归还</Text>
                    <Text className={styles.recordValue}>{record.expectedReturnTime}</Text>
                  </View>
                  {record.actualReturnTime && (
                    <View className={styles.recordRow}>
                      <Text className={styles.recordLabel}>实际归还</Text>
                      <Text className={styles.recordValue}>{record.actualReturnTime}</Text>
                    </View>
                  )}
                </View>
              </View>
            ))}
          </>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

export default StockPage;
