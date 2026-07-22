import React, { useState } from 'react';
import { View, Text, ScrollView, Picker } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import { users as usersData, saveUsers } from '@/services/authService';
import { User, UserRole } from '@/types';

const roleLabels: Record<UserRole, string> = {
  admin: '管理员',
  user: '普通用户',
  visitor: '访客',
};

const roleColors: Record<UserRole, string> = {
  admin: '#165dff',
  user: '#00b42a',
  visitor: '#86909c',
};

const roleOptions = ['管理员', '普通用户', '访客'];
const roleValues: UserRole[] = ['admin', 'user', 'visitor'];

const departmentOptions = ['智能感知实验室', '农业机器人实验室', '综合管理部', '系统管理部'];

/**
 * 密码强度验证
 * 弱：仅字母/数字（6-20位）
 * 中：字母+数字（8-20位）
 * 强：字母+数字+特殊字符（8-20位）
 */
function checkPasswordStrength(pwd: string): { level: '弱' | '中' | '强'; color: string; score: number } {
  let score = 0;
  if (pwd.length >= 6) score += 1;
  if (pwd.length >= 10) score += 1;
  if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) score += 1;
  if (/\d/.test(pwd)) score += 1;
  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pwd)) score += 1;
  if (score <= 1) return { level: '弱', color: '#f53f3f', score };
  if (score <= 3) return { level: '中', color: '#ff7d00', score };
  return { level: '强', color: '#00b42a', score };
}

const UserManagePage: React.FC = () => {
  const [userList, setUserList] = useState<User[]>(() => [...usersData]);
  const [refreshKey, setRefreshKey] = useState(0);

  // 同步持久化
  const syncPersist = (updatedList: User[]) => {
    // 同步到模块级数组
    usersData.length = 0;
    usersData.push(...updatedList);
    saveUsers();
  };

  // 生成唯一ID
  const generateId = () => 'u-' + Date.now().toString(36) + Math.random().toString(36).substr(2, 4);

  // 密码强度百分比
  const getStrengthPercent = (level: string) => {
    if (level === '强') return 100;
    if (level === '中') return 60;
    return 30;
  };

  // 创建新用户（含密码设置）
  const handleAddUser = () => {
    Taro.showModal({
      title: '添加新用户',
      content: '请输入用户名',
      editable: true,
      placeholderText: '例如：陈阳',
      success: (res) => {
        if (!res.confirm || !res.content) return;
        const name = res.content.trim();
        if (!name) {
          Taro.showToast({ title: '用户名不能为空', icon: 'none' });
          return;
        }
        if (userList.some(u => u.name === name)) {
          Taro.showToast({ title: '用户名已存在', icon: 'none' });
          return;
        }
        Taro.showModal({
          title: '选择部门',
          content: '请选择用户所属部门',
          editable: true,
          placeholderText: departmentOptions[0],
          success: (res2) => {
            const dept = (res2.content && res2.content.trim()) || departmentOptions[0];
            Taro.showActionSheet({
              itemList: roleOptions,
              success: (res3) => {
                const newRole = roleValues[res3.tapIndex] || 'user';

                // --- 密码设置 ---
                Taro.showModal({
                  title: '设置密码',
                  content: '请输入用户密码（至少6位，建议包含字母和数字）',
                  editable: true,
                  placeholderText: '输入密码...',
                  success: (res4) => {
                    const pwd = (res4.content || '').trim();
                    if (!res4.confirm) return;
                    if (pwd.length < 6) {
                      Taro.showToast({ title: '密码至少6位', icon: 'none' });
                      return;
                    }

                    const strength = checkPasswordStrength(pwd);
                    const newUser: User = {
                      id: generateId(),
                      name: name,
                      password: pwd,
                      avatar: '',
                      role: newRole,
                      phone: '',
                      email: '',
                      department: dept,
                      createTime: new Date().toISOString().slice(0, 10),
                    };

                    const updated = [...userList, newUser];
                    setUserList(updated);
                    syncPersist(updated);
                    setRefreshKey(k => k + 1);

                    const pwdMsg = strength.level === '弱' ? '（密码强度较弱，建议修改）' : '';
                    Taro.showToast({ title: `用户创建成功${pwdMsg}`, icon: 'success' });
                  }
                });
              }
            });
          }
        });
      }
    });
  };

  // 删除用户
  const handleDeleteUser = (user: User) => {
    if (user.name === 'ADMIN') {
      Taro.showToast({ title: 'ADMIN 系统账户不可删除', icon: 'none' });
      return;
    }
    Taro.showModal({
      title: '确认删除',
      content: `确定要删除用户"${user.name}"吗？此操作不可恢复。`,
      success: (res) => {
        if (res.confirm) {
          const updated = userList.filter(u => u.id !== user.id);
          setUserList(updated);
          syncPersist(updated);
          setRefreshKey(k => k + 1);
          Taro.showToast({ title: '用户已删除', icon: 'success' });
        }
      }
    });
  };

  // 修改角色
  const handleRoleChange = (userId: string, index: number) => {
    const newRole = roleValues[index];
    const updated = userList.map(u => u.id === userId ? { ...u, role: newRole } : u);
    setUserList(updated);
    syncPersist(updated);
    Taro.showToast({ title: `已更改为：${roleLabels[newRole]}`, icon: 'success' });
  };

  // 长按显示详细信息
  const handleUserLongPress = (user: User) => {
    Taro.showModal({
      title: user.name,
      content: `ID: ${user.id}\n角色: ${roleLabels[user.role]}\n部门: ${user.department}\n电话: ${user.phone || '未设置'}\n邮箱: ${user.email || '未设置'}\n密码: ${user.password ? '已设置' : '未设置（默认: lab123）'}\n创建时间: ${user.createTime}`,
      confirmText: '知道了',
    });
  };

  return (
    <ScrollView className={styles.container} scrollY>
      <View className={styles.headerInfo}>
        <Text className={styles.headerText}>
          实验室成员管理 · 共 {userList.length} 人
          {userList.filter(u => u.role === 'admin').length > 0 && ` · 管理员 ${userList.filter(u => u.role === 'admin').length} 人`}
        </Text>
      </View>

      <View className={styles.addBtn} onClick={handleAddUser}>
        <Text className={styles.addBtnIcon}>＋</Text>
        <Text className={styles.addBtnText}>添加新用户（含密码）</Text>
      </View>

      {userList.map((user) => (
        <View
          key={user.id + refreshKey}
          className={styles.userCard}
          onLongPress={() => handleUserLongPress(user)}
        >
          <View className={styles.userCardLeft}>
            <View
              className={styles.avatar}
              style={user.role === 'admin' ? { background: 'linear-gradient(135deg, #165dff, #4080ff)' } : user.role === 'user' ? { background: 'linear-gradient(135deg, #00b42a, #7bc616)' } : { background: 'linear-gradient(135deg, #86909c, #c9cdd4)' }}
            >
              {user.name.charAt(0)}
            </View>
            <View className={styles.userInfo}>
              <View className={styles.nameRow}>
                <Text className={styles.userName}>{user.name}</Text>
                {user.name === 'ADMIN' && (
                  <Text className={styles.systemBadge}>系统</Text>
                )}
              </View>
              <Text className={styles.userDept}>{user.department}</Text>
              <Text className={styles.userContact}>{user.phone || '未设置电话'}</Text>
            </View>
          </View>
          <View className={styles.userCardRight}>
            <View className={styles.actionGroup}>
              <Picker
                mode="selector"
                range={roleOptions}
                value={roleValues.indexOf(user.role)}
                onChange={(e) => handleRoleChange(user.id, Number(e.detail.value))}
              >
                <View className={styles.roleTag} style={{ background: `${roleColors[user.role]}15`, color: roleColors[user.role] }}>
                  <Text>{roleLabels[user.role]}</Text>
                  <Text style={{ marginLeft: '8rpx', fontSize: '20rpx' }}>▼</Text>
                </View>
              </Picker>
              {user.name !== 'ADMIN' && (
                <View className={styles.deleteBtn} onClick={() => handleDeleteUser(user)}>
                  <Text style={{ color: '#f53f3f', fontSize: '22rpx' }}>删除</Text>
                </View>
              )}
            </View>
          </View>
        </View>
      ))}

      <View className={styles.tipSection}>
        <Text className={styles.tipText}>
          💡 点击角色标签可修改权限 · 长按用户卡片查看详细信息 · ADMIN 为系统内置账户
        </Text>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

export default UserManagePage;
