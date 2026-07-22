import React, { useState } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import { items } from '@/data/items';
import { WearPart } from '@/types';

const WearPartsPage: React.FC = () => {
  const [activeItemId, setActiveItemId] = useState<string>('');
  // 使用本地状态管理易损件数据，支持CRUD操作
  const [partsData, setPartsData] = useState<WearPart[]>(() => {
    const allParts = items.filter(i => i.isEquipment).flatMap(i => i.wearParts);
    return allParts;
  });

  const equipmentItems = items.filter(i => i.isEquipment);
  const activeItem = equipmentItems.find(i => i.id === (activeItemId || equipmentItems[0]?.id));
  const wearParts = partsData.filter(p => p.itemId === activeItem?.id);

  // 生成唯一ID
  const generateId = () => 'wp-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4);

  // 添加易损件
  const handleAdd = () => {
    if (!activeItem) return;
    Taro.showModal({
      title: '添加易损件',
      content: '请输入易损件名称',
      editable: true,
      placeholderText: '例如：末端执行器快换盘',
      success: (res) => {
        if (res.confirm && res.content) {
          const name = res.content.trim();
          if (!name) {
            Taro.showToast({ title: '名称不能为空', icon: 'none' });
            return;
          }
          Taro.showModal({
            title: '添加易损件',
            content: '请输入型号',
            editable: true,
            placeholderText: '例如：QC-20',
            success: (res2) => {
              if (res2.confirm) {
                const newPart: WearPart = {
                  id: generateId(),
                  itemId: activeItem.id,
                  name: name,
                  model: res2.content?.trim() || '',
                  replaceCycle: 180,
                  lastReplaceTime: '2026-07-03',
                  nextReplaceTime: '2027-01-03',
                  status: 'normal',
                  stock: 2,
                  minStock: 1,
                  remark: '',
                };
                setPartsData(prev => [...prev, newPart]);
                Taro.showToast({ title: '添加成功', icon: 'success' });
              }
            }
          });
        }
      }
    });
  };

  // 删除易损件
  const handleDelete = (part: WearPart) => {
    Taro.showModal({
      title: '确认删除',
      content: `确定要删除易损件"${part.name}"吗？`,
      success: (res) => {
        if (res.confirm) {
          setPartsData(prev => prev.filter(p => p.id !== part.id));
          Taro.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  };

  // 编辑易损件
  const handleEdit = (part: WearPart) => {
    Taro.showModal({
      title: '编辑易损件',
      content: '请输入新的名称',
      editable: true,
      placeholderText: part.name,
      success: (res) => {
        if (res.confirm && res.content) {
          const newName = res.content.trim();
          if (!newName) {
            Taro.showToast({ title: '名称不能为空', icon: 'none' });
            return;
          }
          Taro.showModal({
            title: '编辑型号',
            content: '请输入新的型号',
            editable: true,
            placeholderText: part.model,
            success: (res2) => {
              if (res2.confirm) {
                setPartsData(prev => prev.map(p =>
                  p.id === part.id
                    ? { ...p, name: newName, model: res2.content?.trim() || p.model }
                    : p
                ));
                Taro.showToast({ title: '修改成功', icon: 'success' });
              }
            }
          });
        }
      }
    });
  };

  return (
    <View className={styles.container}>
      {/* 一级分类：仪器设备切换栏 */}
      <ScrollView className={styles.equipBar} scrollX showScrollbar={false}>
        <View className={styles.equipList}>
          {equipmentItems.map((item) => (
            <View
              key={item.id}
              className={`${styles.equipItem} ${(activeItemId || equipmentItems[0]?.id) === item.id ? styles.equipActive : ''}`}
              onClick={() => setActiveItemId(item.id)}
            >
              <Text className={styles.equipName}>{item.name}</Text>
            </View>
          ))}
          {/* 添加设备按钮 */}
          <View
            className={styles.equipItem}
            style={{ cursor: 'pointer' }}
            onClick={() => {
              Taro.showToast({ title: '请直接选择已有设备类别', icon: 'none' });
            }}
          >
            <Text className={styles.equipName} style={{ color: '#165dff' }}>+ 添加</Text>
          </View>
        </View>
      </ScrollView>

      {/* 设备信息 */}
      {activeItem && (
        <View className={styles.itemInfo}>
          <Text className={styles.itemName}>{activeItem.name}</Text>
          <Text className={styles.itemModel}>{activeItem.model}</Text>
        </View>
      )}

      {/* 二级分类：易损件列表 + CRUD */}
      <View className={styles.partsList}>
        <View style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24rpx' }}>
          <Text style={{ fontSize: '28rpx', fontWeight: 600, color: '#1d2129' }}>易损件列表（{wearParts.length}）</Text>
          <View
            style={{ background: '#165dff', padding: '8rpx 24rpx', borderRadius: '8rpx' }}
            onClick={handleAdd}
          >
            <Text style={{ color: '#fff', fontSize: '24rpx' }}>+ 添加易损件</Text>
          </View>
        </View>

        {wearParts.length === 0 ? (
          <View style={{ textAlign: 'center', padding: '60rpx 0' }}>
            <Text style={{ color: '#86909c', fontSize: '28rpx' }}>暂无易损件数据，点击上方按钮添加</Text>
          </View>
        ) : (
          wearParts.map((part) => (
            <View key={part.id} className={styles.partCard}>
              <View className={styles.partHeader}>
                <Text className={styles.partName}>{part.name}</Text>
                <View className={`${styles.statusTag} ${
                  part.status === 'overdue' ? styles.statusOverdue :
                  part.status === 'warning' ? styles.statusWarning :
                  styles.statusNormal
                }`}>
                  <Text>{part.status === 'overdue' ? '已过期' : part.status === 'warning' ? '即将到期' : '正常'}</Text>
                </View>
              </View>
              <View className={styles.partInfoRow}>
                <Text className={styles.partInfoLabel}>型号</Text>
                <Text className={styles.partInfoValue}>{part.model}</Text>
              </View>
              <View className={styles.partInfoRow}>
                <Text className={styles.partInfoLabel}>更换周期</Text>
                <Text className={styles.partInfoValue}>{part.replaceCycle} 天</Text>
              </View>
              <View className={styles.partInfoRow}>
                <Text className={styles.partInfoLabel}>上次更换</Text>
                <Text className={styles.partInfoValue}>{part.lastReplaceTime}</Text>
              </View>
              <View className={styles.partInfoRow}>
                <Text className={styles.partInfoLabel}>下次更换</Text>
                <Text className={styles.partInfoValue}>{part.nextReplaceTime}</Text>
              </View>
              <View className={styles.partInfoRow}>
                <Text className={styles.partInfoLabel}>库存数量</Text>
                <Text className={`${styles.partInfoValue} ${part.stock <= part.minStock ? styles.lowStock : ''}`}>
                  {part.stock}{part.stock <= part.minStock ? `（低于最低库存${part.minStock}）` : ''}
                </Text>
              </View>
              {part.remark && (
                <View className={styles.partRemark}>
                  <Text className={styles.partInfoLabel}>备注</Text>
                  <Text className={styles.partInfoValue}>{part.remark}</Text>
                </View>
              )}
              {/* 操作按钮 */}
              <View style={{ display: 'flex', gap: '16rpx', marginTop: '16rpx', paddingTop: '16rpx', borderTop: '1rpx solid #f0f0f0' }}>
                <View
                  style={{ background: '#165dff', padding: '6rpx 20rpx', borderRadius: '6rpx' }}
                  onClick={() => handleEdit(part)}
                >
                  <Text style={{ color: '#fff', fontSize: '22rpx' }}>编辑</Text>
                </View>
                <View
                  style={{ background: '#f53f3f', padding: '6rpx 20rpx', borderRadius: '6rpx' }}
                  onClick={() => handleDelete(part)}
                >
                  <Text style={{ color: '#fff', fontSize: '22rpx' }}>删除</Text>
                </View>
              </View>
            </View>
          ))
        )}
      </View>
    </View>
  );
};

export default WearPartsPage;
