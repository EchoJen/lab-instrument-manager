import React, { useState } from 'react';
import { View, Text, Input, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import { createLendingRecord, getItems } from '@/services/itemService';

const LendingFormPage: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [form, setForm] = useState({
    itemId: '',
    borrower: '',
    lendTime: new Date().toLocaleString('zh-CN'),
    expectedReturnTime: '',
    remark: '',
  });
  const [loaded, setLoaded] = useState(false);

  const loadItems = async () => {
    try {
      const data = await getItems({ status: 'available' });
      setItems(data);
      setLoaded(true);
      if (data.length > 0 && !form.itemId) {
        setForm(prev => ({ ...prev, itemId: data[0].id }));
      }
    } catch (err) {
      console.warn('[LendingForm] Failed to load items:', err);
      setLoaded(true);
    }
  };

  if (!loaded) loadItems();

  const itemOptions = items.map(i => `${i.name}（${i.model}）· 库存${i.quantity}`);
  const currentItem = items.find(i => i.id === form.itemId);
  const itemIndex = items.findIndex(i => i.id === form.itemId);

  const handleSubmit = async () => {
    if (!form.itemId || !form.borrower || !form.expectedReturnTime) {
      Taro.showToast({ title: '请填写完整信息', icon: 'none' });
      return;
    }
    try {
      await createLendingRecord({
        itemId: form.itemId,
        itemName: currentItem?.name || '',
        borrower: form.borrower,
        borrowerId: '',
        lendTime: form.lendTime,
        expectedReturnTime: form.expectedReturnTime,
        actualReturnTime: '',
        status: 'lending',
        itemStatus: '正常',
        remark: form.remark,
      });
      Taro.showToast({ title: '借出登记成功', icon: 'success' });
      setTimeout(() => Taro.navigateBack(), 1500);
    } catch (err) {
      console.error('[LendingForm] error:', err);
      Taro.showToast({ title: '登记失败', icon: 'error' });
    }
  };

  return (
    <View className={styles.container}>
      <View className={styles.formCard}>
        <Text className={styles.formTitle}>借出登记</Text>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>借出物品 *</Text>
          <Picker
            mode="selector"
            range={itemOptions}
            value={itemIndex >= 0 ? itemIndex : 0}
            onChange={(e) => setForm(prev => ({ ...prev, itemId: items[Number(e.detail.value)]?.id || '' }))}
          >
            <View className={styles.formPicker}>
              <Text>{currentItem?.name || '请选择'}</Text>
              <Text style={{ color: '#86909c' }}>▼</Text>
            </View>
          </Picker>
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>借用人 *</Text>
          <Input className={styles.formInput} value={form.borrower} placeholder="借用人姓名" onInput={(e) => setForm(prev => ({ ...prev, borrower: e.detail.value }))} />
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>借出时间</Text>
          <Input className={styles.formInput} value={form.lendTime} placeholder="当前时间" onInput={(e) => setForm(prev => ({ ...prev, lendTime: e.detail.value }))} />
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>预计归还时间 *</Text>
          <Input className={styles.formInput} value={form.expectedReturnTime} placeholder="如：2026-07-10" onInput={(e) => setForm(prev => ({ ...prev, expectedReturnTime: e.detail.value }))} />
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>备注</Text>
          <Input className={styles.formInput} value={form.remark} placeholder="备注信息" onInput={(e) => setForm(prev => ({ ...prev, remark: e.detail.value }))} />
        </View>
      </View>

      <View className={styles.submitBtn} style={{ background: 'linear-gradient(135deg, #722ed1 0%, #9254de 100%)' }} onClick={handleSubmit}>
        <Text>确认借出</Text>
      </View>
      <View style={{ height: 40 }} />
    </View>
  );
};

export default LendingFormPage;
