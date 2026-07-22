import React from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';

interface StatCardProps {
  title: string;
  value: number | string;
  unit?: string;
  color?: string;
  onClick?: () => void;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, unit, color = '#165dff', onClick }) => {
  return (
    <View className={styles.statCard} style={{ '--stat-color': color } as any} onClick={onClick}>
      <Text className={styles.statTitle}>{title}</Text>
      <View className={styles.statValueWrap}>
        <Text className={styles.statValue}>{value}</Text>
        {unit && <Text className={styles.statUnit}>{unit}</Text>}
      </View>
    </View>
  );
};

export default StatCard;
