import React, { useState, useEffect } from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import styles from './index.module.scss';
import { getItemDetail } from '@/services/itemService';
import { Item } from '@/types';

const ItemDetailPage: React.FC = () => {
  const router = useRouter();
  const { id } = router.params;
  const [item, setItem] = useState<Item | null>(null);
  const [images, setImages] = useState<string[]>([]);

  useEffect(() => {
    if (id) {
      getItemDetail(id).then((data) => {
        setItem(data || null);
        if (data?.images) {
          setImages(data.images);
        }
      }).catch(err => {
        console.error('[ItemDetail] fetch error:', err);
      });
    }
  }, [id]);

  const handlePreviewImage = (current: string) => {
    Taro.previewImage({
      current,
      urls: images.length > 0 ? images : [current],
    });
  };

  const handleReplaceImage = (index: number) => {
    Taro.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const newImages = [...images];
        newImages[index] = res.tempFilePaths[0];
        setImages(newImages);
        Taro.showToast({ title: '图片已更换', icon: 'none' });
      }
    });
  };

  const handleDeleteImage = (index: number) => {
    Taro.showModal({
      title: '提示',
      content: '确定删除该图片吗？',
      success: (res) => {
        if (res.confirm) {
          const newImages = images.filter((_, i) => i !== index);
          setImages(newImages);
          Taro.showToast({ title: '图片已删除', icon: 'none' });
        }
      }
    });
  };

  if (!item) {
    return (
      <View className={styles.container}>
        <View style={{ textAlign: 'center', padding: '200rpx 0' }}>
          <Text style={{ color: '#86909c' }}>加载中...</Text>
        </View>
      </View>
    );
  }

  const statusMap: Record<string, { label: string; color: string; bg: string }> = {
    available: { label: '可用', color: '#00b42a', bg: '#e8ffea' },
    in_use: { label: '使用中', color: '#165dff', bg: '#e8f0ff' },
    borrowed: { label: '已借出', color: '#ff7d00', bg: '#fff7e8' },
    maintenance: { label: '维护中', color: '#f53f3f', bg: '#fff0f0' },
    scrap: { label: '已报废', color: '#86909c', bg: '#f5f5f5' },
  };

  const statusInfo = statusMap[item.status] || statusMap.available;

  return (
    <View className={styles.container}>
      <View className={styles.imageSection}>
        <Image
          className={styles.mainImage}
          src={images[0] || 'https://picsum.photos/id/160/300/300'}
          mode="aspectFill"
          onClick={() => handlePreviewImage(images[0] || 'https://picsum.photos/id/160/300/300')}
        />
        {images.length > 0 && (
          <View className={styles.imageActions}>
            <View className={styles.imageActionBtn} onClick={() => handleReplaceImage(0)}>
              <Text className={styles.imageActionText}>更换图片</Text>
            </View>
            <View className={styles.imageActionBtn} onClick={() => handleDeleteImage(0)}>
              <Text className={styles.imageActionText}>删除图片</Text>
            </View>
          </View>
        )}
        {images.length === 0 && (
          <View className={styles.imageActions}>
            <View className={styles.imageActionBtn} onClick={() => {
              Taro.chooseImage({
                count: 1,
                sizeType: ['compressed'],
                sourceType: ['album', 'camera'],
                success: (res) => {
                  setImages([res.tempFilePaths[0]]);
                  Taro.showToast({ title: '图片已添加', icon: 'none' });
                }
              });
            }}>
              <Text className={styles.imageActionText}>添加图片</Text>
            </View>
          </View>
        )}
      </View>

      <View className={styles.infoSection}>
        <View className={styles.infoHeader}>
          <Text className={styles.itemName}>{item.name}</Text>
          <View className={styles.statusTag} style={{ background: statusInfo.bg, color: statusInfo.color }}>
            {statusInfo.label}
          </View>
        </View>

        <View className={styles.infoGrid}>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>物品编号</Text>
            <Text className={styles.infoValue}>{item.id}</Text>
          </View>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>型号规格</Text>
            <Text className={styles.infoValue}>{item.model}</Text>
          </View>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>分类</Text>
            <Text className={styles.infoValue}>{item.categoryName}</Text>
          </View>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>库存数量</Text>
            <Text className={styles.infoValue}>{item.quantity}</Text>
          </View>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>存放位置</Text>
            <Text className={styles.infoValue}>{item.location}</Text>
          </View>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>责任人</Text>
            <Text className={styles.infoValue}>{item.responsiblePerson}</Text>
          </View>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>供应商</Text>
            <Text className={styles.infoValue}>{item.supplier}</Text>
          </View>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>采购日期</Text>
            <Text className={styles.infoValue}>{item.purchaseDate}</Text>
          </View>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>保修期限</Text>
            <Text className={styles.infoValue}>{item.warrantyPeriod}</Text>
          </View>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>单价（元）</Text>
            <Text className={styles.infoValue}>¥{item.unitPrice}</Text>
          </View>
          <View className={styles.infoItem}>
            <Text className={styles.infoLabel}>供应商电话</Text>
            <Text className={styles.infoValue}>{item.supplierPhone}</Text>
          </View>
        </View>
      </View>

      {item.description && (
        <View className={styles.descSection}>
          <Text className={styles.descLabel}>使用说明</Text>
          <Text className={styles.descText}>{item.description}</Text>
        </View>
      )}

      {item.isEquipment && item.wearParts.length > 0 && (
        <View className={styles.descSection}>
          <Text className={styles.descLabel}>易损件信息</Text>
          {item.wearParts.map((wp) => (
            <View key={wp.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12rpx 0', borderBottom: '1rpx solid #f2f3f5' }}>
              <View>
                <Text style={{ fontSize: '28rpx', color: '#1d2129' }}>{wp.name}</Text>
                <Text style={{ fontSize: '24rpx', color: '#86909c', marginLeft: '16rpx' }}>{wp.model}</Text>
              </View>
              <Text style={{ fontSize: '24rpx', color: wp.status === 'overdue' ? '#f53f3f' : wp.status === 'warning' ? '#ff7d00' : '#00b42a' }}>
                {wp.status === 'overdue' ? '已过期' : wp.status === 'warning' ? '即将到期' : '正常'}
              </Text>
            </View>
          ))}
          <View
            style={{ marginTop: '16rpx' }}
            onClick={() => Taro.navigateTo({ url: `/pages/wear-parts/index?itemId=${item.id}` })}
          >
            <Text style={{ color: '#165dff', fontSize: '28rpx' }}>查看完整易损件清单 →</Text>
          </View>
        </View>
      )}

      <View style={{ height: 140 }} />

      <View className={styles.actionBar}>
        <View className={`${styles.actionBtn} ${styles.actionOutline}`} onClick={() => Taro.navigateBack()}>
          <Text>返回</Text>
        </View>
        {item.isConsumable && (
          <View className={`${styles.actionBtn} ${styles.actionOutline}`} onClick={() => Taro.navigateTo({ url: '/pages/consumable-analysis/index' })}>
            <Text>耗材分析</Text>
          </View>
        )}
        <View className={`${styles.actionBtn} ${styles.actionPrimary}`} onClick={() => Taro.navigateTo({ url: `/pages/item-form/index?id=${item.id}` })}>
          <Text>编辑</Text>
        </View>
      </View>
    </View>
  );
};

export default ItemDetailPage;
