import React, { useState } from 'react';
import { View, Text, Input, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import { returnLending } from '@/services/itemService';
import { lendingRecords } from '@/data/lendingRecords';

const ReturnFormPage: React.FC = () => {
  const activeLendings = lendingRecords.filter(r => r.status === 'lending' || r.status === 'overdue');
  const [selected, setSelected] = useState('');
  const [actualReturnTime, setActualReturnTime] = useState(new Date().toLocaleString('zh-CN'));
  const [itemStatus, setItemStatus] = useState('正常');

  const lendingOptions = activeLendings.map(l => `${l.itemName} - ${l.borrower}（${l.lendTime}）`);
  const currentIdx = activeLendings.findIndex(l => l.id === selected);

  const handleSubmit = async () => {
    if (!selected) {
      Taro.showToast({ title: '请选择归还物品', icon: 'none' });
      return;
    }
    try {
      await returnLending(selected, actualReturnTime, itemStatus);
      Taro.showToast({ title: '归还登记成功', icon: 'success' });
      setTimeout(() => Taro.navigateBack(), 1500);
    } catch (err) {
      console.error('[ReturnForm] error:', err);
      Taro.showToast({ title: '登记失败', icon: 'error' });
    }
  };

  return (
    <View className={styles.container}>
      <View className={styles.formCard}>
        <Text className={styles.formTitle}>归还登记</Text>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>借出物品 *</Text>
          <Picker
            mode="selector"
            range={lendingOptions}
            value={currentIdx >= 0 ? currentIdx : 0}
            onChange={(e) => setSelected(activeLendings[Number(e.detail.value)]?.id || '')}
          >
            <View className={styles.formPicker}>
              <Text>{selected ? activeLendings[currentIdx]?.itemName || '' : '请选择'}</Text>
              <Text style={{ color: '#86909c' }}>▼</Text>
            </View>
          </Picker>
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>实际归还时间</Text>
          <Input className={styles.formInput} value={actualReturnTime} onInput={(e) => setActualReturnTime(e.detail.value)} />
        </View>

        <View className={styles.formItem}>
          <Text className={styles.formLabel}>归还时物品状态</Text>
          <Input className={styles.formInput} value={itemStatus} placeholder="正常/损坏" onInput={(e) => setItemStatus(e.detail.value)} />
        </View>
      </View>

      <View className={styles.submitBtn} style={{ background: 'linear-gradient(135deg, #00b42a 0%, #33c648 100%)' }} onClick={handleSubmit}>
        <Text>确认归还</Text>
      </View>
      <View style={{ height: 40 }} />
    </View>
  );
};

export default ReturnFormPage;
