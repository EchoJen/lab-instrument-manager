import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, Swiper, SwiperItem, Image, Button } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import styles from './index.module.scss';
import ItemCard from '@/components/ItemCard';
import SearchBar from '@/components/SearchBar';
import { getItems, getCategories, deleteItem } from '@/services/itemService';
import { Item, Category } from '@/types';
import { getCurrentUserId } from '@/services/authService';

const ItemsPage: React.FC = () => {
  const [items, setItems] = useState<Item[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [keyword, setKeyword] = useState('');
  const [activeStatus, setActiveStatus] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [swipedItemId, setSwipedItemId] = useState<string | null>(null);
  const touchStartX = useRef(0);
  const touchMoveX = useRef(0);

  const fetchData = async () => {
    setLoading(true);
    try {
      const categoryList = await getCategories();
      setCategories(categoryList);

      const params: any = {};
      if (activeCategory !== 'all') params.categoryId = activeCategory;
      if (keyword) params.keyword = keyword;
      if (activeStatus !== 'all') params.status = activeStatus;

      // 按当前登录用户过滤数据
      const currentUserId = getCurrentUserId();
      if (currentUserId) {
        params.createdBy = currentUserId;
      }

      const itemList = await getItems(params);
      setItems(itemList);
    } catch (err) {
      console.error('[ItemsPage] fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  // 每次页面显示时重新获取数据（解决 navigateBack 后 stale 数据问题）
  useDidShow(() => {
    fetchData();
  });

  // 分类/状态筛选变化时重新获取
  useEffect(() => {
    const timer = setTimeout(() => fetchData(), 300);
    return () => clearTimeout(timer);
  }, [activeCategory, activeStatus]);

  const handleSearch = () => {
    fetchData();
  };

  const handleItemClick = (item: Item) => {
    Taro.navigateTo({ url: `/pages/item-detail/index?id=${item.id}` });
  };

  const handleAddItem = () => {
    Taro.navigateTo({ url: '/pages/item-form/index' });
  };

  const handleTouchStart = (itemId: string, e: any) => {
    touchStartX.current = e.touches[0].clientX;
    touchMoveX.current = 0;
  };

  const handleTouchMove = (itemId: string, e: any) => {
    touchMoveX.current = e.touches[0].clientX - touchStartX.current;
    if (touchMoveX.current < -30) {
      setSwipedItemId(itemId);
    } else if (touchMoveX.current > 30) {
      setSwipedItemId(null);
    }
  };

  const handleTouchEnd = () => {
    // 保持状态
  };

  const handleDeleteItem = (item: Item) => {
    Taro.showModal({
      title: '确认删除',
      content: `确定要删除物品"${item.name}"吗？此操作不可恢复。`,
      success: async (res) => {
        if (res.confirm) {
          try {
            await deleteItem(item.id);
            setItems(prev => prev.filter(i => i.id !== item.id));
            setSwipedItemId(null);
            Taro.showToast({ title: '已删除', icon: 'success' });
          } catch (err) {
            console.error('[ItemsPage] delete error:', err);
            Taro.showToast({ title: '删除失败', icon: 'error' });
          }
        }
      }
    });
  };

  const statusBadges = [
    { label: '全部', key: 'all', color: '#165dff' },
    { label: '可用', key: 'available', color: '#00b42a' },
    { label: '使用中', key: 'in_use', color: '#165dff' },
    { label: '已借出', key: 'borrowed', color: '#ff7d00' },
  ];

  return (
    <View className={styles.container}>
      <View className={styles.searchArea}>
        <SearchBar value={keyword} onChange={setKeyword} onSearch={handleSearch} />
      </View>

      <ScrollView className={styles.categoryBar} scrollX showScrollbar={false}>
        <View className={styles.categoryList}>
          {categories.map((cat, index) => (
            <View
              key={cat.id}
              className={`${styles.categoryItem} ${activeCategory === cat.id ? styles.categoryActive : ''}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              <Text className={styles.categoryName}>{cat.name}</Text>
              {activeCategory === cat.id && <View className={styles.activeIndicator} />}
            </View>
          ))}
          <View
            className={`${styles.categoryItem} ${activeCategory === 'all' ? styles.categoryActive : ''}`}
            onClick={() => setActiveCategory('all')}
          >
            <Text className={styles.categoryName}>全部分类</Text>
            {activeCategory === 'all' && <View className={styles.activeIndicator} />}
          </View>
        </View>
      </ScrollView>

      <View className={styles.statusFilter}>
        <ScrollView scrollX showScrollbar={false} className={styles.statusScroll}>
          <View className={styles.statusList}>
            {statusBadges.map((badge) => (
              <View
                key={badge.key}
                className={`${styles.statusItem} ${activeStatus === badge.key ? styles.statusItemActive : ''}`}
                onClick={() => { setActiveStatus(badge.key); }}
              >
                <Text className={styles.statusLabel}>{badge.label}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>

      <ScrollView className={styles.itemList} scrollY>
        {loading ? (
          <View className={styles.emptyState}>
            <Text className={styles.emptyText}>加载中...</Text>
          </View>
        ) : items.length === 0 ? (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>📦</Text>
            <Text className={styles.emptyText}>暂无物品数据</Text>
          </View>
        ) : (
          items.map((item) => (
            <View
              key={item.id}
              className={styles.swipeableItem}
              onTouchStart={(e) => handleTouchStart(item.id, e)}
              onTouchMove={(e) => handleTouchMove(item.id, e)}
              onTouchEnd={handleTouchEnd}
            >
              <View
                className={`${styles.itemContent} ${swipedItemId === item.id ? styles.itemContentSwiped : ''}`}
                style={{ transition: 'transform 0.3s ease' }}
              >
                <ItemCard
                  id={item.id}
                  name={item.name}
                  model={item.model}
                  categoryName={item.categoryName}
                  quantity={item.quantity}
                  minQuantity={item.minQuantity}
                  location={item.location}
                  status={item.status}
                  image={item.images[0]}
                  onClick={() => handleItemClick(item)}
                />
              </View>
              {swipedItemId === item.id && (
                <View className={styles.swipeDeleteBtn} onClick={() => handleDeleteItem(item)}>
                  <Text className={styles.swipeDeleteText}>删除</Text>
                </View>
              )}
            </View>
          ))
        )}
        <View style={{ height: 120 }} />
      </ScrollView>

      <View className={styles.fab} onClick={handleAddItem}>
        <Text className={styles.fabIcon}>＋</Text>
        <Text className={styles.fabText}>新增</Text>
      </View>
    </View>
  );
};

export default ItemsPage;
