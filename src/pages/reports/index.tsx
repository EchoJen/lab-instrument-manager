import React, { useState } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import styles from './index.module.scss';
import StatCard from '@/components/StatCard';
import { computeDashboardStats, computeCategoryDistribution, computeMonthlyStock, computeUsageFrequency } from '@/data/statistics';
import { exportCategoryDistribution, exportMonthlyStock, exportUsageFrequency, exportAsPng } from '@/services/exportService';
import { Statistics, ChartData } from '@/types';
import { items } from '@/data/items';

const colors = ['#165dff', '#00b42a', '#ff7d00', '#f53f3f', '#722ed1'];

const ReportsPage: React.FC = () => {
  const [reportStats, setReportStats] = useState<Statistics>(computeDashboardStats());
  const [catDist, setCatDist] = useState<ChartData>(computeCategoryDistribution());
  const [monthly, setMonthly] = useState<ChartData>(computeMonthlyStock());
  const [usage, setUsage] = useState<ChartData>(computeUsageFrequency());
  const [showZoomChart, setShowZoomChart] = useState<string | null>(null);

  // 每次页面显示时重新计算统计
  useDidShow(() => {
    setReportStats(computeDashboardStats());
    setCatDist(computeCategoryDistribution());
    setMonthly(computeMonthlyStock());
    setUsage(computeUsageFrequency());
  });

  const maxChartValue = Math.max(...catDist.values, 1);

  const handleChartZoom = (chartType: string) => {
    setShowZoomChart(chartType);
  };

  const handleCloseZoom = () => {
    setShowZoomChart(null);
  };

  const handleStatClick = (type: string) => {
    if (type === 'total') {
      const catCounts: Record<string, number> = {};
      items.forEach((i: any) => { catCounts[i.categoryName] = (catCounts[i.categoryName] || 0) + 1; });
      const detail = Object.entries(catCounts).map(([k, v]) => `${k}: ${v}件`).join('\n');
      Taro.showModal({
        title: `物品总数: ${items.length}件`,
        content: detail || '暂无物品',
        confirmText: '知道了',
      });
    } else {
      const statusMap: Record<string, string> = { available: '可用的', inUse: '使用中', borrowed: '已借出' };
      const statusKey = type === 'available' ? 'available' : type === 'inUse' ? 'in_use' : 'borrowed';
      const filtered = items.filter((i: any) => i.status === statusKey);
      const names = filtered.map((i: any) => i.name).join('、');
      Taro.showModal({
        title: `${statusMap[type]}: ${filtered.length}件`,
        content: names || '暂无',
        confirmText: '知道了',
      });
    }
  };

  const handleExport = () => {
    Taro.showActionSheet({
      itemList: ['导出为PNG图片', '导出分类分布数据(CSV)', '导出月度出入库统计(CSV)', '导出使用频率排行(CSV)', '导出全部(CSV)'],
      success: (res) => {
        switch (res.tapIndex) {
          case 0:
            Taro.showLoading({ title: '生成PNG中...' });
            setTimeout(() => {
              exportAsPng('.container', '实验室报表');
              Taro.hideLoading();
            }, 500);
            break;
          case 1: exportCategoryDistribution(); Taro.showToast({ title: '导出成功', icon: 'success' }); break;
          case 2: exportMonthlyStock(); Taro.showToast({ title: '导出成功', icon: 'success' }); break;
          case 3: exportUsageFrequency(); Taro.showToast({ title: '导出成功', icon: 'success' }); break;
          case 4:
            exportCategoryDistribution();
            exportMonthlyStock();
            exportUsageFrequency();
            Taro.showToast({ title: '导出成功', icon: 'success' });
            break;
        }
      }
    });
  };

  const renderZoomChart = () => {
    if (!showZoomChart) return null;
    const data = showZoomChart === 'category' ? catDist : showZoomChart === 'monthly' ? monthly : usage;
    const maxVal = Math.max(...data.values, 1);
    const chartColors = showZoomChart === 'monthly' ? ['#4080ff'] : colors;
    return (
      <View className={styles.zoomOverlay} onClick={handleCloseZoom}>
        <View className={styles.zoomContainer} onClick={(e) => e.stopPropagation()}>
          <View className={styles.zoomHeader}>
            <Text className={styles.zoomTitle}>
              {showZoomChart === 'category' ? '物品分类占比（放大）' : 
               showZoomChart === 'monthly' ? '近半年入库量统计（放大）' : 
               '本月使用次数排行（放大）'}
            </Text>
            <View className={styles.zoomClose} onClick={handleCloseZoom}>
              <Text style={{ color: '#fff', fontSize: '36rpx' }}>✕</Text>
            </View>
          </View>
          <View className={styles.zoomBody}>
            <View className={styles.zoomChartBars}>
              {data.labels.map((label, i) => (
                <View key={i} className={styles.zoomBarGroup}>
                  <View className={styles.zoomBarValue}>{data.values[i]}</View>
                  <View className={styles.zoomBar} style={{
                    height: `${(data.values[i] / maxVal) * 300 + 30}rpx`,
                    background: chartColors[i % chartColors.length],
                  }} />
                  <Text className={styles.zoomBarLabel}>{label}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <ScrollView className={styles.container} scrollY>
      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>库存概况</Text>
        </View>
        <View className={styles.statsGrid}>
          <View onClick={() => handleStatClick('total')}><StatCard title="物品总数" value={reportStats.totalItems} unit="件" color="#165dff" /></View>
          <View onClick={() => handleStatClick('available')}><StatCard title="可用的" value={reportStats.availableItems} unit="件" color="#00b42a" /></View>
          <View onClick={() => handleStatClick('inUse')}><StatCard title="使用中" value={reportStats.inUseItems} unit="件" color="#165dff" /></View>
          <View onClick={() => handleStatClick('borrowed')}><StatCard title="已借出" value={reportStats.borrowedItems} unit="件" color="#ff7d00" /></View>
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>分类分布</Text>
        </View>
        <View className={styles.chartCard} onClick={() => handleChartZoom('category')}>
          <Text className={styles.chartTitle}>物品分类占比</Text>
          <View className={styles.chartBars}>
            {catDist.labels.map((label, i) => (
              <View key={i} className={styles.barGroup}>
                <View className={styles.barValue}>{catDist.values[i]}</View>
                <View
                  className={styles.bar}
                  style={{
                    height: `${(catDist.values[i] / maxChartValue) * 160 + 20}rpx`,
                    background: colors[i % colors.length],
                  }}
                />
                <Text className={styles.barLabel}>{label.slice(0, 4)}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>月度出入库</Text>
        </View>
        <View className={styles.chartCard} onClick={() => handleChartZoom('monthly')}>
          <Text className={styles.chartTitle}>近半年入库量统计</Text>
          <View className={styles.chartBars}>
            {monthly.labels.map((label, i) => (
              <View key={i} className={styles.barGroup}>
                <View className={styles.barValue}>{monthly.values[i]}</View>
                <View
                  className={styles.bar}
                  style={{
                    height: `${(monthly.values[i] / Math.max(...monthly.values, 1)) * 160 + 20}rpx`,
                    background: '#4080ff',
                  }}
                />
                <Text className={styles.barLabel}>{label}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>使用频率排行</Text>
        </View>
        <View className={styles.chartCard} onClick={() => handleChartZoom('usage')}>
          <Text className={styles.chartTitle}>本月使用次数</Text>
          <View className={styles.chartBars}>
            {usage.labels.map((label, i) => (
              <View key={i} className={styles.barGroup}>
                <View className={styles.barValue}>{usage.values[i]}</View>
                <View
                  className={styles.bar}
                  style={{
                    height: `${(usage.values[i] / Math.max(...usage.values, 1)) * 160 + 20}rpx`,
                    background: colors[i % colors.length],
                  }}
                />
                <Text className={styles.barLabel}>{label.slice(0, 4)}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>耗材预警分析</Text>
        </View>
        <View
          className={styles.exportBtn}
          onClick={() => Taro.navigateTo({ url: '/pages/consumable-analysis/index' })}
        >
          <Text>查看耗材分析详情 →</Text>
        </View>
      </View>

      <View className={styles.exportBtn} onClick={handleExport}>
        <Text>📊 导出数据报表</Text>
      </View>
      <View style={{ height: 40 }} />

      {renderZoomChart()}
    </ScrollView>
  );
};

export default ReportsPage;
