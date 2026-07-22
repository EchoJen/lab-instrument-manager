import React, { useState } from 'react';
import { View, Text, Input, Picker, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './form.module.scss';
import { createStockRecord, getItems } from '@/services/itemService';

const StockOutPage: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [form, setForm] = useState({
    itemId: '',
    quantity: 1,
    purpose: '',
    operator: '当前用户',
    remark: '',
  });
  const [loaded, setLoaded] = useState(false);

  if (!loaded) {
    getItems().then(data => {
      setItems(data);
      setLoaded(true);
      if (data.length > 0) {
        setForm(prev => ({ ...prev, itemId: data[0].id }));
      }
    }).catch((err) => {
      console.warn('[StockOut] Failed to load items:', err);
      setLoaded(true);
    });
  }

  const itemOptions = items.map(i => `${i.name}（库存：${i.quantity}）`);
  const currentItem = items.find(i => i.id === form.itemId);
  const itemIndex = items.findIndex(i => i.id === form.itemId);

  const handleSubmit = async () => {
    if (!form.itemId || !form.quantity) {
      Taro.showToast({ title: '请填写完整信息', icon: 'none' });
      return;
    }
    if (Number(form.quantity) > (currentItem?.quantity || 0)) {
      Taro.showToast({ title: '出库数量不能大于库存', icon: 'none' });
      return;
    }
    try {
      await createStockRecord({
        itemId: form.itemId,
        itemName: currentItem?.name || '',
        type: 'out',
        quantity: Number(form.quantity),
        operator: form.operator,
        operatorId: 'u-1',
        operationTime: new Date().toISOString().slice(0, 16).replace('T', ' '),
        purpose: form.purpose,
        remark: form.remark,
      });
      Taro.showToast({ title: '出库登记成功', icon: 'success' });
      setTimeout(() => Taro.navigateBack(), 1500);
    } catch (err) {
      console.error('[StockOut] error:', err);
      Taro.showToast({ title: '登记失败', icon: 'error' });
    }
  };

  return (
    <View className={styles.container}>
      <View className={styles.formCard}>
        <Text className={styles.formTitle}>出库登记</Text>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>物品</Text>
          <Picker
            mode="selector"
            range={itemOptions}
            value={itemIndex >= 0 ? itemIndex : 0}
            onChange={(e) => setForm(prev => ({ ...prev, itemId: items[Number(e.detail.value)]?.id || '' }))}
          >
            <View className={styles.formPicker}>
              <Text>{currentItem?.name || '请选择物品'}</Text>
              <Text style={{ color: '#86909c' }}>▼</Text>
            </View>
          </Picker>
          {currentItem && (
            <Text style={{ fontSize: '24rpx', color: currentItem.quantity <= currentItem.minQuantity ? '#f53f3f' : '#86909c', marginTop: '8rpx' }}>
              当前库存：{currentItem.quantity} 件（最低库存：{currentItem.minQuantity}）
            </Text>
          )}
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>出库数量 *</Text>
          <Input className={styles.formInput} value={String(form.quantity)} type="number" placeholder="请输入数量" onInput={(e) => setForm(prev => ({ ...prev, quantity: Number(e.detail.value) || 0 }))} />
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>用途说明 *</Text>
          <Input className={styles.formInput} value={form.purpose} placeholder="如：实验使用、领用" onInput={(e) => setForm(prev => ({ ...prev, purpose: e.detail.value }))} />
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>操作人</Text>
          <Input className={styles.formInput} value={form.operator} placeholder="操作人姓名" onInput={(e) => setForm(prev => ({ ...prev, operator: e.detail.value }))} />
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>备注</Text>
          <Input className={styles.formInput} value={form.remark} placeholder="备注信息" onInput={(e) => setForm(prev => ({ ...prev, remark: e.detail.value }))} />
        </View>
      </View>

      <View className={styles.submitBtn} style={{ background: 'linear-gradient(135deg, #ff7d00 0%, #ff9400 100%)' }} onClick={handleSubmit}>
        <Text>确认出库</Text>
      </View>
      <View style={{ height: 40 }} />
    </View>
  );
};

export default StockOutPage;
