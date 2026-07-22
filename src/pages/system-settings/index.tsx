import React from 'react';
import Taro from '@tarojs/taro';
import { View, Text, ScrollView } from '@tarojs/components';
import styles from './index.module.scss';

const SystemSettingsPage: React.FC = () => {
  // 可替换为部署后的实际域名
  const WEB_URL = `${window.location.protocol}//${window.location.host}/`;

  const handleOpenWebVersion = () => {
    window.open(WEB_URL, '_blank');
  };

  return (
    <View className={styles.container}>
      <View className={styles.tabBar}>
        <View className={`${styles.tab} ${styles.tabActive}`}>
          <Text className={styles.tabText}>关于我们</Text>
        </View>
      </View>

      <ScrollView className={styles.content} scrollY>
        <View className={styles.aboutSection}>
          <View className={styles.aboutLogo}>🔬</View>
          <Text className={styles.aboutTitle}>智能感知与农业机器人实验室</Text>
          <Text className={styles.aboutSubtitle}>仪器管理系统</Text>
          <Text className={styles.version}>v1.0.0</Text>
        </View>

        <View className={styles.aboutCard}>
          <Text className={styles.aboutCardLabel}>系统用途</Text>
          <Text className={styles.aboutCardText}>
            本系统专为智能感知与农业机器人实验室设计，用于全面统计和管理实验室内各类物品，包含机械设备、加工制造工具、实验耗材及生活用具等，实现实验室物品管理的数字化、规范化。
          </Text>
        </View>

        <View className={styles.aboutCard}>
          <Text className={styles.aboutCardLabel}>技术支持</Text>
          <Text className={styles.aboutCardText}>
            智能感知与农业机器人实验室
          </Text>
        </View>

        <View className={styles.aboutCard}>
          <Text className={styles.aboutCardLabel}>网页版入口</Text>
          <Text
            className={styles.aboutLink}
            onClick={handleOpenWebVersion}
          >
            {WEB_URL}
          </Text>
          <Text className={styles.aboutCardHint}>
            点击上方链接可在浏览器新标签页中打开系统网页版，支持在电脑端直接使用全部功能。
          </Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

export default SystemSettingsPage;
