import React from 'react';
import { View, Text, Image } from '@tarojs/components';
import styles from './index.module.scss';

interface ItemCardProps {
  id: string;
  name: string;
  model: string;
  categoryName: string;
  quantity: number;
  minQuantity: number;
  location: string;
  status: string;
  image?: string;
  onClick?: () => void;
}

const statusMap: Record<string, { label: string; className: string }> = {
  available: { label: '可用', className: 'statusAvailable' },
  in_use: { label: '使用中', className: 'statusInUse' },
  borrowed: { label: '已借出', className: 'statusBorrowed' },
  maintenance: { label: '维护中', className: 'statusMaintenance' },
  scrap: { label: '已报废', className: 'statusScrap' },
};

const ItemCard: React.FC<ItemCardProps> = ({ id, name, model, categoryName, quantity, minQuantity, location, status, image, onClick }) => {
  const statusInfo = statusMap[status] || { label: '未知', className: 'statusUnknown' };
  const isLowStock = !['scrap', 'maintenance'].includes(status) && quantity <= minQuantity;

  return (
    <View className={styles.itemCard} onClick={onClick}>
      <View className={styles.imageWrap}>
        <Image
          className={styles.itemImage}
          src={image || 'https://picsum.photos/id/160/300/300'}
          mode="aspectFill"
        />
      </View>
      <View className={styles.itemInfo}>
        <View className={styles.itemHeader}>
          <Text className={styles.itemName}>{name}</Text>
          <View className={`${styles.statusTag} ${styles[statusInfo.className]}`}>
            <Text className={styles.statusText}>{statusInfo.label}</Text>
          </View>
        </View>
        <Text className={styles.itemModel}>{model}</Text>
        <Text className={styles.itemMeta}>
          {id} · {location}
        </Text>
        <View className={styles.itemFooter}>
          <Text className={styles.itemQuantity}>
            库存：<Text className={isLowStock ? styles.lowStock : styles.normalStock}>{quantity}</Text>
            {isLowStock && <Text className={styles.lowStockHint}>（低于最低库存{minQuantity}）</Text>}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default ItemCard;
