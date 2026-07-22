import React from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import styles from './index.module.scss';

// 科研配色方案 Nature/Science 风格
const COLORS = ['#3B7DD8', '#5BC0EB', '#86BC42', '#F6AE2D', '#F26419'];

// 模拟周使用量数据（近7天）
const weeklyData = [2.1, 1.8, 2.5, 2.0, 3.2, 2.8, 1.5];
// 模拟月使用量数据（近4周）
const monthlyData = [
  { label: '第一周', value: 8.5 },
  { label: '第二周', value: 10.2 },
  { label: '第三周', value: 7.8 },
  { label: '第四周', value: 9.5 },
];
// 模拟趋势数据（近30天）
const trendData = [1.5, 2.0, 1.8, 2.5, 2.2, 3.0, 2.8, 2.5, 3.2, 2.0, 1.8, 2.4, 2.6, 3.0, 2.8, 3.5, 3.2, 2.8, 3.0, 2.5, 2.0, 2.8, 3.2, 3.5, 3.0, 2.5, 2.0, 1.8, 2.2, 2.0];

// 周标签
const weekLabels = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

// 趋势图X轴标签（每5天一个）
const trendLabels = trendData.map((_, i) => {
  if (i === 0 || i === 29 || i % 5 === 0) return `第${i + 1}天`;
  return '';
});

// 构建趋势折线SVG路径
const buildTrendPath = (data: number[], svgWidth: number, svgHeight: number): string => {
  const padding = 30;
  const w = svgWidth - padding * 2;
  const h = svgHeight - 30;
  const maxVal = Math.max(...data) * 1.15;
  const minVal = Math.min(...data) * 0.85;
  const range = maxVal - minVal || 1;

  return data.map((val, i) => {
    const x = padding + (i / (data.length - 1)) * w;
    const y = 10 + h - ((val - minVal) / range) * h;
    if (i === 0) return `M ${x} ${y}`;
    return `L ${x} ${y}`;
  }).join(' ');
};

// 构建趋势面积图SVG路径
const buildAreaPath = (data: number[], svgWidth: number, svgHeight: number): string => {
  const padding = 30;
  const w = svgWidth - padding * 2;
  const h = svgHeight - 30;
  const maxVal = Math.max(...data) * 1.15;
  const minVal = Math.min(...data) * 0.85;
  const range = maxVal - minVal || 1;

  const linePath = data.map((val, i) => {
    const x = padding + (i / (data.length - 1)) * w;
    const y = 10 + h - ((val - minVal) / range) * h;
    if (i === 0) return `M ${x} ${y}`;
    return `L ${x} ${y}`;
  }).join(' ');

  const lastX = padding + w;
  const firstX = padding;

  return `${linePath} L ${lastX} ${10 + h} L ${firstX} ${10 + h} Z`;
};

// 计算饼图 conic-gradient
const calcPieGradient = (data: { label: string; value: number }[]): string => {
  const total = data.reduce((s, d) => s + d.value, 0);
  let currentDeg = 0;
  const stops = data.map((d, i) => {
    const percent = (d.value / total) * 100;
    const startDeg = currentDeg;
    const endDeg = currentDeg + percent;
    currentDeg = endDeg;
    return `${COLORS[i % COLORS.length]} ${startDeg}% ${endDeg}%`;
  });
  return `conic-gradient(${stops.join(', ')})`;
};

const totalUsage = monthlyData.reduce((s, d) => s + d.value, 0);

const ConsumableAnalysisPage: React.FC = () => {
  return (
    <ScrollView className={styles.container} scrollY>
      {/* Header */}
      <View className={styles.headerSection}>
        <Text className={styles.headerTitle}>耗材分析看板</Text>
        <View className={styles.headerStats}>
          <View className={styles.headerStatItem}>
            <Text className={styles.headerStatValue}>{totalUsage.toFixed(1)}</Text>
            <Text className={styles.headerStatLabel}>月总用量</Text>
          </View>
          <View className={styles.headerStatItem}>
            <Text className={styles.headerStatValue}>{(totalUsage / 30).toFixed(1)}</Text>
            <Text className={styles.headerStatLabel}>日均用量</Text>
          </View>
          <View className={styles.headerStatItem}>
            <Text className={styles.headerStatValue}>{weeklyData.length}</Text>
            <Text className={styles.headerStatLabel}>统计天数</Text>
          </View>
        </View>
      </View>

      {/* 趋势图 */}
      <View className={styles.chartCard}>
        <Text className={styles.cardTitle}>耗材使用量趋势</Text>
        <Text className={styles.cardSubtitle}>近30天使用量变化曲线（单位：kg）</Text>
        <View className={styles.trendChart}>
          <svg viewBox="0 0 600 300" className={styles.trendSvg}>
            {/* 面积填充 */}
            <path
              d={buildAreaPath(trendData, 600, 300)}
              className={styles.trendArea}
            />
            {/* 折线 */}
            <path
              d={buildTrendPath(trendData, 600, 300)}
              className={styles.trendLine}
            />
            {/* 数据点 */}
            {trendData.map((val, i) => {
              const padding = 30;
              const w = 600 - padding * 2;
              const h = 300 - 30;
              const maxVal = Math.max(...trendData) * 1.15;
              const minVal = Math.min(...trendData) * 0.85;
              const range = maxVal - minVal || 1;
              const cx = padding + (i / (trendData.length - 1)) * w;
              const cy = 10 + h - ((val - minVal) / range) * h;
              return (
                <circle
                  key={i}
                  cx={cx}
                  cy={cy}
                  r={i % 5 === 0 ? 5 : 3}
                  className={i === trendData.length - 1 ? styles.trendDotActive : styles.trendDot}
                />
              );
            })}
          </svg>
        </View>
        <View className={styles.trendLabels}>
          {trendData.filter((_, i) => i === 0 || i === 29 || i % 5 === 0).map((_, idx) => {
            const labels = trendLabels.filter(l => l !== '');
            return (
              <Text key={idx} className={styles.trendLabel}>{labels[idx] || ''}</Text>
            );
          })}
        </View>
      </View>

      {/* 柱状图 */}
      <View className={styles.chartCard}>
        <Text className={styles.cardTitle}>周使用量统计</Text>
        <Text className={styles.cardSubtitle}>近7天耗材使用量对比（单位：kg）</Text>
        <View className={styles.barChartContainer}>
          {weeklyData.map((val, i) => {
            const maxVal = Math.max(...weeklyData);
            const heightPercent = (val / maxVal) * 100;
            return (
              <View key={i} className={styles.barWrapper}>
                <View
                  className={`${styles.bar} ${styles[`barColor${i}` as keyof typeof styles]}`}
                  style={{ height: `${heightPercent}%` }}
                >
                  <Text className={styles.barValue}>{val.toFixed(1)}</Text>
                </View>
                <Text className={styles.barLabel}>{weekLabels[i]}</Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* 饼图 */}
      <View className={styles.chartCard}>
        <Text className={styles.cardTitle}>月使用量分布</Text>
        <Text className={styles.cardSubtitle}>近4周耗材使用量占比分析</Text>
        <View className={styles.pieChartContainer}>
          <View className={styles.pieWrapper}>
            <View
              className={styles.pieChart}
              style={{ background: calcPieGradient(monthlyData) }}
            />
            <View className={styles.pieCenterText}>
              <Text className={styles.pieCenterValue}>{totalUsage.toFixed(1)}</Text>
              <Text className={styles.pieCenterLabel}>总量(kg)</Text>
            </View>
          </View>
          <View className={styles.pieLegend}>
            {monthlyData.map((d, i) => (
              <View key={i} className={styles.legendItem}>
                <View className={styles.legendDot} style={{ background: COLORS[i % COLORS.length] }} />
                <Text className={styles.legendLabel}>{d.label}</Text>
                <Text className={styles.legendValue}>{d.value.toFixed(1)}kg</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
};

export default ConsumableAnalysisPage;
