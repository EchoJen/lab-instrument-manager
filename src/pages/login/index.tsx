import React, { useState, useEffect } from 'react';
import { View, Text, Input } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';
import { login, getSessionUserSync } from '@/services/authService';

const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // 如果已登录则自动跳转到首页
  useEffect(() => {
    const sessionUser = getSessionUserSync();
    if (sessionUser) {
      Taro.switchTab({ url: '/pages/home/index' });
    }
  }, []);

  const handleLogin = async () => {
    if (!username || !password) {
      setError('请输入用户名和密码');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const result = await login(username, password);
      if (result.success) {
        Taro.showToast({ title: '登录成功', icon: 'success' });
        Taro.switchTab({ url: '/pages/home/index' });
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('登录失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = () => {
    // 在 Taro H5 中通过键盘 Enter 触发登录
  };

  return (
    <View className={styles.container}>
      <View className={styles.loginBox}>
        <View className={styles.logoArea}>
          <View className={styles.logo}>🔬</View>
          <Text className={styles.logoText}>智能感知与农业机器人实验室</Text>
          <Text className={styles.logoSub}>仪器管理系统</Text>
        </View>

        <View className={styles.formArea}>
          <View className={styles.inputGroup}>
            <Text className={styles.inputIcon}>👤</Text>
            <Input
              className={styles.input}
              value={username}
              placeholder="请输入用户名"
              onInput={(e) => setUsername(e.detail.value)}
            />
          </View>

          <View className={styles.inputGroup}>
            <Text className={styles.inputIcon}>🔒</Text>
            <Input
              className={styles.input}
              value={password}
              password
              placeholder="请输入密码"
              onInput={(e) => setPassword(e.detail.value)}
              onConfirm={handleLogin}
            />
          </View>

          {error && <Text className={styles.error}>{error}</Text>}

          <View className={styles.loginBtn} onClick={handleLogin}>
            <Text>{loading ? '登录中...' : '登 录'}</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default LoginPage;
