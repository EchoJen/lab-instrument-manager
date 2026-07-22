import React, { useState } from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import styles from './index.module.scss';
import { users as usersData, getSessionUserSync, logout } from '@/services/authService';
import { checkOverdueLendings } from '@/services/itemService';
import { User } from '@/types';

const MinePage: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const sessionUser = getSessionUserSync();
    return sessionUser || usersData[0];
  });
  const [refreshKey, setRefreshKey] = useState(0);

  // 页面显示时执行逾期检测并刷新
  useDidShow(() => {
    checkOverdueLendings();
    setRefreshKey(k => k + 1);
    const sessionUser = getSessionUserSync();
    if (sessionUser) {
      setCurrentUser(sessionUser);
    }
  });

  // 操作菜单 / 账户切换状态
  const [showActionSheet, setShowActionSheet] = useState(false);
  const [showAccountSwitch, setShowAccountSwitch] = useState(false);

  // 头像点击：弹出操作菜单
  const handleAvatarClick = () => {
    setShowActionSheet(true);
  };

  // 切换到指定账户（不验证密码，纯切换）
  const handleSwitchAccount = (user: User) => {
    try {
      const session = {
        currentUser: user,
        isLoggedIn: true,
        loginTime: new Date().toISOString(),
      };
      localStorage.setItem('lab_auth_session', JSON.stringify(session));
    } catch (e) {
      console.warn('[Mine] Failed to save session on switch:', e);
    }
    setCurrentUser(user);
    setShowAccountSwitch(false);
    Taro.showToast({ title: `已切换到 ${user.name}`, icon: 'success' });
  };

  // 添加新账户：跳转到用户管理页面
  const handleAddAccount = () => {
    setShowAccountSwitch(false);
    setShowActionSheet(false);
    Taro.navigateTo({ url: '/pages/user-manage/index' });
  };

  const menuGroups = [
    {
      items: [
        { icon: '📦', color: '#165dff', title: '易损件管理', path: '/pages/wear-parts/index' },
        { icon: '📊', color: '#00b42a', title: '耗材分析', path: '/pages/consumable-analysis/index' },
      ]
    },
    {
      items: [
        { icon: '👥', color: '#722ed1', title: '用户管理', path: '/pages/user-manage/index', badge: 0 },
        { icon: '📋', color: '#f53f3f', title: '删除记录', path: '/pages/delete-records/index' },
      ]
    },
    {
      items: [
        { icon: 'ℹ️', color: '#86909c', title: '关于我们', path: '/pages/system-settings/index' },
      ]
    }
  ];

  const handleNavigate = (path: string) => {
    if (path) {
      Taro.navigateTo({ url: path });
    } else {
      Taro.showToast({ title: '功能开发中', icon: 'none' });
    }
  };

  const handleLogout = () => {
    Taro.showModal({
      title: '退出登录',
      content: '确定要退出当前登录吗？',
      confirmText: '退出',
      success: async (res) => {
        if (res.confirm) {
          await logout();
          Taro.reLaunch({ url: '/pages/login/index' });
        }
      }
    });
  };

  const otherUsers = usersData.filter(u => u.id !== currentUser.id);

  return (
    <View className={styles.container}>
      {/* 用户卡片 */}
      <View className={styles.userCard}>
        <View className={styles.userAvatar} onClick={handleAvatarClick}>
          {currentUser.avatar ? (
            <Image src={currentUser.avatar} className={styles.avatarImg} />
          ) : (
            currentUser.name.charAt(0)
          )}
        </View>
        <View className={styles.userInfo}>
          <Text className={styles.userName}>
            {currentUser.name}
            <Text className={styles.roleBadge}>
              {currentUser.role === 'admin' ? '管理员' : currentUser.role === 'user' ? '普通用户' : '访客'}
            </Text>
          </Text>
        </View>
        <View className={styles.logoutBtn} onClick={handleLogout}>
          <Text style={{ fontSize: '24rpx', color: 'rgba(255,255,255,0.8)' }}>退出</Text>
        </View>
      </View>

      {/* 菜单组 */}
      {menuGroups.map((group, gi) => (
        <View key={gi} className={styles.menuGroup}>
          {group.items.map((item, ii) => (
            <View key={ii} className={styles.menuItem} onClick={() => {
              handleNavigate(item.path);
            }}>
              <View className={styles.menuLeft}>
                <View className={styles.menuIcon} style={{ background: `${item.color}15` }}>
                  <Text>{item.icon}</Text>
                </View>
                <Text className={styles.menuTitle}>{item.title}</Text>
              </View>
              <View className={styles.menuRight}>
                {(item.badge ?? 0) > 0 && (
                  <Text className={styles.badge}>{item.badge}</Text>
                )}
                <Text className={styles.arrow}>›</Text>
              </View>
            </View>
          ))}
        </View>
      ))}

      <Text className={styles.version}>实验室物品管理系统 v1.0.0</Text>

      {/* =============== 操作菜单（overlay 与 panel 为同级兄弟元素） =============== */}
      {showActionSheet && (
        <>
          {/* 遮罩层：点击白色背景关闭 */}
          <View className={styles.overlay} onClick={() => setShowActionSheet(false)} />
          {/* 面板：事件独立于 overlay */}
          <View className={styles.actionSheetWrapper}>
            <View className={styles.actionSheet}>
              <Text className={styles.actionSheetTitle}>账户操作</Text>
              <View className={styles.actionItem} onClick={() => { setShowActionSheet(false); setShowAccountSwitch(true); }}>
                <Text className={styles.actionIcon}>🔄</Text>
                <Text>切换账户</Text>
              </View>
              <View className={styles.actionItem} onClick={handleAddAccount}>
                <Text className={styles.actionIcon}>➕</Text>
                <Text>添加/管理账户</Text>
              </View>
              <View className={styles.actionCancel} onClick={() => setShowActionSheet(false)}>
                <Text>取消</Text>
              </View>
            </View>
          </View>
        </>
      )}

      {/* =============== 账户切换面板 =============== */}
      {showAccountSwitch && (
        <>
          <View className={styles.overlay} onClick={() => setShowAccountSwitch(false)} />
          <View className={styles.actionSheetWrapper}>
            <View className={styles.actionSheet}>
              <Text className={styles.actionSheetTitle}>切换账户</Text>
              {otherUsers.length === 0 ? (
                <View style={{ padding: '60rpx', textAlign: 'center' }}>
                  <Text style={{ color: '#86909c', fontSize: '28rpx' }}>暂无其他账户</Text>
                </View>
              ) : (
                otherUsers.map(user => (
                  <View key={user.id} className={styles.actionItem} onClick={() => handleSwitchAccount(user)}>
                    <View className={styles.switchUserAvatar}>
                      {user.avatar ? (
                        <Image src={user.avatar} className={styles.switchAvatarImg} />
                      ) : (
                        user.name.charAt(0)
                      )}
                    </View>
                    <View style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
                      <Text style={{ fontWeight: 500 }}>{user.name}</Text>
                      <Text style={{ fontSize: '24rpx', color: '#86909c', marginLeft: '12rpx' }}>
                        {user.role === 'admin' ? '管理员' : user.role === 'user' ? '普通用户' : '访客'}
                      </Text>
                    </View>
                  </View>
                ))
              )}
              <View className={styles.actionItem} onClick={handleAddAccount}>
                <Text className={styles.actionIcon}>➕</Text>
                <Text>添加账户</Text>
              </View>
              <View className={styles.actionCancel} onClick={() => setShowAccountSwitch(false)}>
                <Text>取消</Text>
              </View>
            </View>
          </View>
        </>
      )}

    </View>
  );
};

export default MinePage;
