import React, { useState } from 'react';
import { View, Text, Input, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import { createUsageRecord, getItems } from '@/services/itemService';

const UsageFormPage: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [form, setForm] = useState({
    itemId: '',
    userName: '',
    startTime: new Date().toLocaleString('zh-CN'),
    endTime: '',
    purpose: '',
    beforeStatus: '正常',
    remark: '',
  });
  const [loaded, setLoaded] = useState(false);

  const loadItems = async () => {
    try {
      const data = await getItems();
      setItems(data.filter(i => ['available', 'in_use'].includes(i.status)));
      setLoaded(true);
      if (data.length > 0 && !form.itemId) {
        setForm(prev => ({ ...prev, itemId: data[0].id }));
      }
    } catch (err) {
      console.warn('[UsageForm] Failed to load items:', err);
      setLoaded(true);
    }
  };

  if (!loaded) loadItems();

  const itemOptions = items.map(i => `${i.name}（${i.categoryName}）`);
  const currentItem = items.find(i => i.id === form.itemId);
  const itemIndex = items.findIndex(i => i.id === form.itemId);

  const handleSubmit = async () => {
    if (!form.itemId || !form.userName || !form.purpose) {
      Taro.showToast({ title: '请填写完整信息', icon: 'none' });
      return;
    }
    try {
      await createUsageRecord({
        itemId: form.itemId,
        itemName: currentItem?.name || '',
        userId: 'u-1',
        userName: form.userName,
        startTime: form.startTime,
        endTime: form.endTime || form.startTime,
        purpose: form.purpose,
        beforeStatus: form.beforeStatus,
        afterStatus: form.beforeStatus,
        remark: form.remark,
      });
      Taro.showToast({ title: '使用登记成功', icon: 'success' });
      setTimeout(() => Taro.navigateBack(), 1500);
    } catch (err) {
      console.error('[UsageForm] error:', err);
      Taro.showToast({ title: '登记失败', icon: 'error' });
    }
  };

  return (
    <View className={styles.container}>
      <View className={styles.formCard}>
        <Text className={styles.formTitle}>使用登记</Text>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>使用物品 *</Text>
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
          <Text className={styles.formLabel}>使用人 *</Text>
          <Input className={styles.formInput} value={form.userName} placeholder="姓名" onInput={(e) => setForm(prev => ({ ...prev, userName: e.detail.value }))} />
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>开始时间</Text>
          <Input className={styles.formInput} value={form.startTime} placeholder="如：2026-07-03 09:00" onInput={(e) => setForm(prev => ({ ...prev, startTime: e.detail.value }))} />
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>预计结束</Text>
          <Input className={styles.formInput} value={form.endTime} placeholder="如：2026-07-03 18:00" onInput={(e) => setForm(prev => ({ ...prev, endTime: e.detail.value }))} />
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>使用目的 *</Text>
          <Input className={styles.formInput} value={form.purpose} placeholder="如：实验测试" onInput={(e) => setForm(prev => ({ ...prev, purpose: e.detail.value }))} />
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>状态</Text>
          <Input className={styles.formInput} value={form.beforeStatus} placeholder="使用前状态" onInput={(e) => setForm(prev => ({ ...prev, beforeStatus: e.detail.value }))} />
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>备注</Text>
          <Input className={styles.formInput} value={form.remark} placeholder="备注" onInput={(e) => setForm(prev => ({ ...prev, remark: e.detail.value }))} />
        </View>
      </View>

      <View className={styles.submitBtn} onClick={handleSubmit}>
        <Text>提交使用登记</Text>
      </View>
      <View style={{ height: 40 }} />
    </View>
  );
};

export default UsageFormPage;
