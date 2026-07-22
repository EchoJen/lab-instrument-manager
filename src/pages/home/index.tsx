import React, { useState } from 'react';
import { View, Text, ScrollView, Input } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import styles from './index.module.scss';
import { getItems, checkOverdueLendings, persistLendingRecords } from '@/services/itemService';
import { getCurrentUserId } from '@/services/authService';
import { computeDashboardStats } from '@/data/statistics';
import { stockRecords } from '@/data/stockRecords';
import { lendingRecords } from '@/data/lendingRecords';
import { getTodos, addTodo, updateTodo, toggleTodo, deleteTodo } from '@/services/todoService';
import { Statistics, LendingRecord, Item, TodoItem } from '@/types';

const HomePage: React.FC = () => {
  const [stats, setStats] = useState<Statistics>(computeDashboardStats());
  const [pendings, setPendings] = useState<LendingRecord[]>(() =>
    lendingRecords.filter(r => r.status === 'lending' || r.status === 'overdue')
  );
  const [todos, setTodos] = useState<TodoItem[]>(() => getTodos());
  const [showTodoModal, setShowTodoModal] = useState(false);
  const [todoModalMode, setTodoModalMode] = useState<'add' | 'edit'>('add');
  const [editTodoId, setEditTodoId] = useState<string | null>(null);
  const [todoInput, setTodoInput] = useState('');

  // 每次页面显示时重新计算统计数据
  useDidShow(() => {
    checkOverdueLendings();
    const currentUserId = getCurrentUserId();
    if (currentUserId) {
      getItems({ createdBy: currentUserId }).then((userItems: Item[]) => {
        const cats = new Set(userItems.map(i => i.categoryName));
        const available = userItems.filter(i => i.status === 'available').length;
        const inUse = userItems.filter(i => i.status === 'in_use').length;
        const borrowed = userItems.filter(i => i.status === 'borrowed').length;
        const lowStock = userItems.filter(i => i.minQuantity && i.quantity <= i.minQuantity).length;
        const now = new Date();
        const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        const monthlyStockIn = stockRecords
          .filter(r => r.type === 'in' && r.operationTime.slice(0, 7) === thisMonth)
          .reduce((sum, r) => sum + r.quantity, 0);
        const monthlyStockOut = stockRecords
          .filter(r => r.type === 'out' && r.operationTime.slice(0, 7) === thisMonth)
          .reduce((sum, r) => sum + r.quantity, 0);
        setStats({
          totalItems: userItems.length,
          totalCategories: cats.size,
          availableItems: available,
          inUseItems: inUse,
          borrowedItems: borrowed,
          lowStockItems: lowStock,
          overdueLendings: pendings.length,
          monthlyStockIn,
          monthlyStockOut,
        });
      }).catch((err) => {
        console.warn('[Home] Failed to load items for stats:', err);
        setStats(computeDashboardStats());
      });
    } else {
      setStats(computeDashboardStats());
    }
    setPendings(lendingRecords.filter(r => r.status === 'lending' || r.status === 'overdue'));
    setTodos(getTodos());
  });

  const statItems = [
    { title: '物品总数', value: stats.totalItems, unit: '件', color: '#165dff', icon: '📦', statusKey: 'all' },
    { title: '在库可用', value: stats.availableItems, unit: '件', color: '#00b42a', icon: '✅', statusKey: 'available' },
    { title: '使用中', value: stats.inUseItems, unit: '件', color: '#165dff', icon: '🔧', statusKey: 'in_use' },
    { title: '已借出', value: stats.borrowedItems, unit: '件', color: '#ff7d00', icon: '📋', statusKey: 'borrowed' },
    { title: '低库存', value: stats.lowStockItems, unit: '件', color: '#f53f3f', icon: '⚠️', statusKey: 'low' },
    { title: '逾期未还', value: stats.overdueLendings, unit: '件', color: '#f53f3f', icon: '🚫', statusKey: 'overdue' },
  ];

  const handleNavigate = (url: string) => {
    Taro.switchTab({ url });
  };

  const handleStatClick = (statusKey: string) => {
    Taro.switchTab({ url: '/pages/items/index' });
  };

  // ========== 借出待办操作 ==========
  const handlePendingClick = (item: LendingRecord) => {
    Taro.showModal({
      title: '待办操作',
      content: `物品：${item.itemName}\n借用人：${item.borrower}\n预计归还：${item.expectedReturnTime}`,
      confirmText: '标记已归还',
      cancelText: '稍后处理',
      success: (res) => {
        if (res.confirm) {
          item.status = 'returned';
          item.actualReturnTime = new Date().toISOString().slice(0, 10);
          setPendings(prev => prev.filter(p => p.id !== item.id));
          persistLendingRecords();
          Taro.showToast({ title: '已标记归还', icon: 'success' });
        }
      }
    });
  };

  // ========== 自定义待办操作 ==========
  /** 打开新增弹窗 */
  const openAddTodo = () => {
    setTodoModalMode('add');
    setEditTodoId(null);
    setTodoInput('');
    setShowTodoModal(true);
  };

  /** 打开编辑弹窗 */
  const openEditTodo = (todo: TodoItem) => {
    setTodoModalMode('edit');
    setEditTodoId(todo.id);
    setTodoInput(todo.content);
    setShowTodoModal(true);
  };

  /** 关闭弹窗 */
  const closeTodoModal = () => {
    setShowTodoModal(false);
    setTodoInput('');
    setEditTodoId(null);
  };

  /** 确认新增/修改 */
  const confirmTodo = () => {
    const text = todoInput.trim();
    if (!text) {
      Taro.showToast({ title: '请输入待办内容', icon: 'none' });
      return;
    }
    if (todoModalMode === 'add') {
      addTodo(text);
    } else if (editTodoId) {
      updateTodo(editTodoId, text);
    }
    closeTodoModal();
    setTodos(getTodos());
    Taro.showToast({ title: todoModalMode === 'add' ? '已添加' : '已修改', icon: 'success' });
  };

  /** 切换完成状态 */
  const handleToggleTodo = (id: string) => {
    toggleTodo(id);
    setTodos(getTodos());
  };

  /** 删除待办 */
  const handleDeleteTodo = (todo: TodoItem) => {
    Taro.showModal({
      title: '删除待办',
      content: `确定要删除「${todo.content}」吗？`,
      confirmText: '删除',
      cancelText: '取消',
      confirmColor: '#f53f3f',
      success: (res) => {
        if (res.confirm) {
          deleteTodo(todo.id);
          setTodos(getTodos());
          Taro.showToast({ title: '已删除', icon: 'success' });
        }
      }
    });
  };

  const quickActions = [
    { icon: '📦', color: '#165dff', text: '物品入库', path: '/pages/stock-in/index' },
    { icon: '📤', color: '#ff7d00', text: '物品出库', path: '/pages/stock-out/index' },
    { icon: '🔧', color: '#00b42a', text: '使用登记', path: '/pages/usage-form/index' },
    { icon: '📋', color: '#722ed1', text: '借用登记', path: '/pages/lending-form/index' },
  ];

  const handleAction = (action: typeof quickActions[0]) => {
    Taro.navigateTo({ url: action.path });
  };

  return (
    <ScrollView className={styles.container} scrollY>
      <View className={styles.headerBanner}>
        <Text className={styles.greeting}>智能感知与农业机器人实验室仪器管理系统</Text>
      </View>

      <View className={styles.statCard3x2}>
        {statItems.map((item, index) => (
          <View key={index} className={styles.statCardItem} onClick={() => handleStatClick(item.statusKey)}>
            <View className={styles.statIcon} style={{ background: `${item.color}15` }}>
              <Text>{item.icon}</Text>
            </View>
            <View className={styles.statInfo}>
              <Text className={styles.statTitle}>{item.title}</Text>
              <View className={styles.statValueWrap}>
                <Text className={styles.statValue} style={{ color: item.color }}>{item.value}</Text>
                <Text className={styles.statUnit}>{item.unit}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>快捷操作</Text>
        </View>
        <View className={styles.quickActions}>
          {quickActions.map((action, index) => (
            <View key={index} className={styles.actionItem} onClick={() => handleAction(action)}>
              <View className={styles.actionIcon} style={{ background: `${action.color}15` }}>
                <Text>{action.icon}</Text>
              </View>
              <Text className={styles.actionText}>{action.text}</Text>
            </View>
          ))}
        </View>
      </View>

      {pendings.length > 0 && (
        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>待办提醒</Text>
          </View>
          <View className={styles.pendingList}>
            {pendings.map((item) => (
              <View key={item.id} className={styles.pendingItem} onClick={() => handlePendingClick(item)}>
                <View className={styles.pendingInfo}>
                  <Text className={styles.pendingName}>{item.itemName}</Text>
                  <Text className={styles.pendingDesc}>
                    借用人：{item.borrower} · 预计归还：{item.expectedReturnTime}
                  </Text>
                </View>
                <Text className={styles.pendingBadge}>
                  {item.status === 'overdue' ? '已逾期' : '待归还'}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* ====== 自定义待办提醒模块 ====== */}
      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>自定义待办</Text>
          <View className={styles.todoHeaderActions}>
            {todos.filter(t => t.status === 'pending').length > 0 && (
              <Text className={styles.todoBadge}>
                {todos.filter(t => t.status === 'pending').length}
              </Text>
            )}
            <Text className={styles.addTodoBtn} onClick={openAddTodo}>＋ 新增</Text>
          </View>
        </View>
        {todos.length === 0 ? (
          <View className={styles.emptyTodo}>
            <Text className={styles.emptyTodoText}>暂无待办，点击右上角「＋ 新增」添加</Text>
          </View>
        ) : (
          <View className={styles.todoList}>
            {todos.map(todo => (
              <View key={todo.id} className={`${styles.todoItem} ${todo.status === 'completed' ? styles.todoCompleted : ''}`}>
                {/* 勾选按钮 */}
                <View
                  className={`${styles.todoCheckbox} ${todo.status === 'completed' ? styles.todoCheckboxChecked : ''}`}
                  onClick={() => handleToggleTodo(todo.id)}
                >
                  {todo.status === 'completed' ? <Text>✓</Text> : null}
                </View>
                {/* 内容 */}
                <View className={styles.todoContent}>
                  <Text className={styles.todoText}>{todo.content}</Text>
                  {todo.status === 'completed' && todo.completeTime && (
                    <Text className={styles.todoTime}>完成于 {todo.completeTime}</Text>
                  )}
                  {todo.status === 'pending' && (
                    <Text className={styles.todoTime}>创建于 {todo.createTime}</Text>
                  )}
                </View>
                {/* 操作按钮 */}
                <View className={styles.todoActions}>
                  <Text
                    className={styles.todoActionBtn}
                    onClick={() => openEditTodo(todo)}
                  >
                    ✏️
                  </Text>
                  <Text
                    className={styles.todoActionBtn}
                    onClick={() => handleDeleteTodo(todo)}
                  >
                    🗑️
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* ====== 新增/编辑待办弹窗 ====== */}
      {showTodoModal && (
        <View className={styles.todoModalOverlay}>
          <View className={styles.todoModal}>
            <Text className={styles.todoModalTitle}>
              {todoModalMode === 'add' ? '新增待办' : '编辑待办'}
            </Text>
            <Input
              className={styles.todoModalInput}
              value={todoInput}
              onInput={e => setTodoInput(e.detail.value)}
              placeholder="请输入待办内容"
              focus
              maxlength={200}
            />
            <View className={styles.todoModalBtns}>
              <View className={styles.todoModalBtn} onClick={closeTodoModal}>
                <Text>取消</Text>
              </View>
              <View className={`${styles.todoModalBtn} ${styles.todoModalBtnPrimary}`} onClick={confirmTodo}>
                <Text>确认</Text>
              </View>
            </View>
          </View>
        </View>
      )}

      <View style={{ height: '20rpx' }} />
    </ScrollView>
  );
};

export default HomePage;
