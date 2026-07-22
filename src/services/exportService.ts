import Taro from '@tarojs/taro';
import { categoryDistribution, monthlyStockChart, usageFrequency } from '@/data/statistics';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

function formatCsv(headers: string[], rows: string[][]): string {
  const headerLine = headers.join(',');
  const dataLines = rows.map(row => row.join(','));
  return [headerLine, ...dataLines].join('\n');
}

function downloadCsv(content: string, filename: string) {
  // In Taro mini-program environment, use clipboard as fallback
  try {
    // @ts-ignore - FileSystemManager might not be available in all environments
    const fs = Taro.getFileSystemManager();
    const path = `${Taro.env.USER_DATA_PATH}/${filename}`;
    fs.writeFileSync(path, content, 'utf8');
    Taro.openDocument({ filePath: path });
  } catch {
    // Fallback: show content in modal
    Taro.setClipboardData({ data: content });
  }
}

export async function exportCategoryDistribution(): Promise<void> {
  await delay(200);
  const headers = ['分类名称', '物品数量'];
  const rows = categoryDistribution.labels.map((label, i) => [
    label,
    String(categoryDistribution.values[i]),
  ]);
  const csv = formatCsv(headers, rows);
  downloadCsv(csv, `category-distribution-${Date.now()}.csv`);
}

export async function exportMonthlyStock(): Promise<void> {
  await delay(200);
  const headers = ['月份', '入库量'];
  const rows = monthlyStockChart.labels.map((label, i) => [
    label,
    String(monthlyStockChart.values[i]),
  ]);
  const csv = formatCsv(headers, rows);
  downloadCsv(csv, `monthly-stock-${Date.now()}.csv`);
}

export async function exportUsageFrequency(): Promise<void> {
  await delay(200);
  const headers = ['物品名称', '使用次数'];
  const rows = usageFrequency.labels.map((label, i) => [
    label,
    String(usageFrequency.values[i]),
  ]);
  const csv = formatCsv(headers, rows);
  downloadCsv(csv, `usage-frequency-${Date.now()}.csv`);
}

export async function exportAsPng(elementId: string, filename: string): Promise<void> {
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    // 捕获报表区域
    const reportEl = document.querySelector(elementId);
    if (!reportEl) {
      Taro.showToast({ title: '导出失败：未找到报表区域', icon: 'none' });
      return;
    }
    // 使用 html2canvas
    const html2canvas = (await import('html2canvas')).default;
    const capturedCanvas = await html2canvas(reportEl as HTMLElement, {
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: true,
      logging: false,
    });
    const link = document.createElement('a');
    link.download = `${filename}.png`;
    link.href = capturedCanvas.toDataURL('image/png');
    link.click();
    Taro.showToast({ title: 'PNG 导出成功', icon: 'success' });
  } catch (err) {
    console.error('PNG export error:', err);
    // Fallback: 使用 exportService已有的CSV导出
    Taro.showToast({ title: 'PNG导出失败，已切换为CSV导出', icon: 'none' });
    exportCategoryDistribution();
    exportMonthlyStock();
    exportUsageFrequency();
  }
}
