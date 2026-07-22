import { Item } from '@/types';

const today = '2026-07-03';

export const items: Item[] = [
  {
    id: 'item-1', name: '六轴协作机械臂', model: 'UR5e', categoryId: 'cat-1', categoryName: '机械设备类',
    specification: '负载5kg，工作半径850mm', purchaseDate: '2025-03-15', unitPrice: 185000, quantity: 1, minQuantity: 1,
    location: 'A栋101室-1号工位', responsiblePerson: '张伟', supplier: '优傲机器人', supplierPhone: '010-88886666',
    warrantyPeriod: '2年', description: '通用工业协作机器人，适用于精密装配、搬运等任务',
    images: ['https://picsum.photos/id/201/300/300'], status: 'available', createTime: '2025-03-15', updateTime: today,
    isConsumable: false, isEquipment: true, wearParts: [
      { id: 'wp-1', itemId: 'item-1', name: '末端执行器快换盘', model: 'QC-20', replaceCycle: 180, lastReplaceTime: '2025-09-15', nextReplaceTime: '2026-03-15', status: 'normal', stock: 2, minStock: 1, remark: '' },
      { id: 'wp-2', itemId: 'item-1', name: '减速机', model: 'RV-20E', replaceCycle: 365, lastReplaceTime: '2025-06-15', nextReplaceTime: '2026-06-15', status: 'warning', stock: 1, minStock: 1, remark: '即将到更换周期' },
    ]
  },
  {
    id: 'item-2', name: '直线滑轨模组', model: 'KK6005C-300A1', categoryId: 'cat-1', categoryName: '机械设备类',
    specification: '行程300mm，重复定位精度±0.01mm', purchaseDate: '2025-02-20', unitPrice: 4500, quantity: 3, minQuantity: 1,
    location: 'A栋102室-货架B2', responsiblePerson: '李明', supplier: '上银科技', supplierPhone: '0512-57778888',
    warrantyPeriod: '1年', description: '高精度直线运动模组',
    images: ['https://picsum.photos/id/119/300/300'], status: 'available', createTime: '2025-02-20', updateTime: today,
    isConsumable: false, isEquipment: true, wearParts: [
      { id: 'wp-3', itemId: 'item-2', name: '滑块导轨', model: 'HGH20CA', replaceCycle: 90, lastReplaceTime: '2026-04-01', nextReplaceTime: '2026-07-01', status: 'overdue', stock: 5, minStock: 2, remark: '已过更换期，请尽快更换' },
    ]
  },
  {
    id: 'item-3', name: '3D打印机', model: 'Creality K1 Max', categoryId: 'cat-1', categoryName: '机械设备类',
    specification: '打印尺寸300x300x300mm', purchaseDate: '2025-06-01', unitPrice: 5999, quantity: 2, minQuantity: 1,
    location: 'A栋103室-3D打印区', responsiblePerson: '王磊', supplier: '深圳创想三维', supplierPhone: '0755-86668888',
    warrantyPeriod: '1年', description: '高速3D打印机，支持多种耗材',
    images: ['https://picsum.photos/id/3/300/300'], status: 'in_use', createTime: '2025-06-01', updateTime: today,
    isConsumable: false, isEquipment: true, wearParts: [
      { id: 'wp-4', itemId: 'item-3', name: '打印喷嘴', model: '0.4mm黄铜喷嘴', replaceCycle: 60, lastReplaceTime: '2026-05-01', nextReplaceTime: '2026-07-01', status: 'overdue', stock: 10, minStock: 3, remark: '' },
      { id: 'wp-5', itemId: 'item-3', name: '送料齿轮', model: 'MK8', replaceCycle: 90, lastReplaceTime: '2026-03-01', nextReplaceTime: '2026-06-01', status: 'overdue', stock: 5, minStock: 2, remark: '建议尽快更换' },
    ]
  },
  {
    id: 'item-4', name: '台虎钳', model: '8寸重型台虎钳', categoryId: 'cat-2', categoryName: '加工制造工具类',
    specification: '开口200mm，夹紧力5000N', purchaseDate: '2025-01-10', unitPrice: 680, quantity: 4, minQuantity: 2,
    location: 'A栋101室-钳工台', responsiblePerson: '赵强', supplier: '得力工具', supplierPhone: '400-888-8888',
    warrantyPeriod: '1年', description: '精密台虎钳',
    images: ['https://picsum.photos/id/160/300/300'], status: 'available', createTime: '2025-01-10', updateTime: today,
    isConsumable: false, isEquipment: false, wearParts: []
  },
  {
    id: 'item-5', name: '扭力扳手', model: 'CDI 602N', categoryId: 'cat-2', categoryName: '加工制造工具类',
    specification: '10-200N.m，精度±3%', purchaseDate: '2025-04-05', unitPrice: 3200, quantity: 2, minQuantity: 1,
    location: 'A栋102室-工具柜A1', responsiblePerson: '李明', supplier: '世达工具', supplierPhone: '400-800-8800',
    warrantyPeriod: '2年', description: '预置式扭力扳手',
    images: ['https://picsum.photos/id/9/300/300'], status: 'borrowed', createTime: '2025-04-05', updateTime: today,
    isConsumable: false, isEquipment: false, wearParts: []
  },
  {
    id: 'item-6', name: '电钻', model: '博世 GSB 18V-55', categoryId: 'cat-2', categoryName: '加工制造工具类',
    specification: '18V充电式冲击钻', purchaseDate: '2025-05-20', unitPrice: 1899, quantity: 3, minQuantity: 1,
    location: 'A栋101室-工具柜B1', responsiblePerson: '赵强', supplier: '博世电动工具', supplierPhone: '400-820-8788',
    warrantyPeriod: '1年', description: '充电式冲击电钻',
    images: ['https://picsum.photos/id/8/300/300'], status: 'in_use', createTime: '2025-05-20', updateTime: today,
    isConsumable: false, isEquipment: false, wearParts: []
  },
  {
    id: 'item-7', name: 'PLA耗材', model: 'PLA+ 1.75mm 白色', categoryId: 'cat-3', categoryName: '实验耗材类',
    specification: '1kg/卷，直径1.75mm±0.02mm', purchaseDate: '2026-06-01', unitPrice: 89, quantity: 8, minQuantity: 5,
    location: 'A栋103室-耗材柜', responsiblePerson: '王磊', supplier: 'Polymaker', supplierPhone: '400-888-9999',
    warrantyPeriod: '无', description: '3D打印PLA+耗材',
    images: ['https://picsum.photos/id/292/300/300'], status: 'available', createTime: '2026-06-01', updateTime: today,
    isConsumable: true, isEquipment: false, dailyUsage: 0.3, wearParts: []
  },
  {
    id: 'item-8', name: 'PETG耗材', model: 'PETG 1.75mm 透明', categoryId: 'cat-3', categoryName: '实验耗材类',
    specification: '1kg/卷，直径1.75mm±0.02mm', purchaseDate: '2026-05-15', unitPrice: 119, quantity: 3, minQuantity: 3,
    location: 'A栋103室-耗材柜', responsiblePerson: '王磊', supplier: 'Polymaker', supplierPhone: '400-888-9999',
    warrantyPeriod: '无', description: '3D打印PETG耗材',
    images: ['https://picsum.photos/id/312/300/300'], status: 'available', createTime: '2026-05-15', updateTime: today,
    isConsumable: true, isEquipment: false, dailyUsage: 0.2, wearParts: []
  },
  {
    id: 'item-9', name: 'A4打印纸', model: 'Double A 80g', categoryId: 'cat-3', categoryName: '实验耗材类',
    specification: '500张/包，80g/m²', purchaseDate: '2026-06-10', unitPrice: 28, quantity: 10, minQuantity: 5,
    location: 'B栋201室-文具柜', responsiblePerson: '刘梅', supplier: '得力文具', supplierPhone: '400-888-8888',
    warrantyPeriod: '无', description: '打印复印纸',
    images: ['https://picsum.photos/id/326/300/300'], status: 'available', createTime: '2026-06-10', updateTime: today,
    isConsumable: true, isEquipment: false, dailyUsage: 1.5, wearParts: []
  },
  {
    id: 'item-10', name: '扫帚套装', model: '3M思高易扫净', categoryId: 'cat-4', categoryName: '生活用具类',
    specification: '扫帚+簸箕套装', purchaseDate: '2026-01-10', unitPrice: 58, quantity: 5, minQuantity: 3,
    location: 'B栋打扫间', responsiblePerson: '刘梅', supplier: '3M家居', supplierPhone: '400-888-8888',
    warrantyPeriod: '无', description: '家用扫帚簸箕套装',
    images: ['https://picsum.photos/id/225/300/300'], status: 'available', createTime: '2026-01-10', updateTime: today,
    isConsumable: false, isEquipment: false, wearParts: []
  },
  {
    id: 'item-11', name: '垃圾桶', model: '得力9197', categoryId: 'cat-4', categoryName: '生活用具类',
    specification: 'ø230mm*250mm，圆形', purchaseDate: '2026-01-10', unitPrice: 25, quantity: 8, minQuantity: 5,
    location: '各办公室', responsiblePerson: '刘梅', supplier: '得力文具', supplierPhone: '400-888-8888',
    warrantyPeriod: '无', description: '办公室垃圾桶',
    images: ['https://picsum.photos/id/230/300/300'], status: 'available', createTime: '2026-01-10', updateTime: today,
    isConsumable: false, isEquipment: false, wearParts: []
  },
  {
    id: 'item-12', name: '数字万用表', model: 'Fluke 17B+', categoryId: 'cat-5', categoryName: '电子测量类',
    specification: '自动量程，真有效值', purchaseDate: '2025-08-15', unitPrice: 1280, quantity: 3, minQuantity: 1,
    location: 'A栋102室-测量仪器柜', responsiblePerson: '李明', supplier: 'Fluke', supplierPhone: '400-810-1488',
    warrantyPeriod: '2年', description: '数字万用表',
    images: ['https://picsum.photos/id/1/300/300'], status: 'available', createTime: '2025-08-15', updateTime: today,
    isConsumable: false, isEquipment: false, wearParts: []
  },
  {
    id: 'item-13', name: '数字示波器', model: 'Rigol DS1102Z-E', categoryId: 'cat-5', categoryName: '电子测量类',
    specification: '100MHz带宽，1GSa/s采样率', purchaseDate: '2025-09-01', unitPrice: 2800, quantity: 2, minQuantity: 1,
    location: 'A栋102室-测量仪器柜', responsiblePerson: '张伟', supplier: '普源精电', supplierPhone: '400-888-7777',
    warrantyPeriod: '3年', description: '数字示波器',
    images: ['https://picsum.photos/id/2/300/300'], status: 'available', createTime: '2025-09-01', updateTime: today,
    isConsumable: false, isEquipment: false, wearParts: []
  },
  {
    id: 'item-14', name: '水平仪', model: '博世GLL 3-80 X', categoryId: 'cat-2', categoryName: '加工制造工具类',
    specification: '三线激光水平仪', purchaseDate: '2025-03-10', unitPrice: 1580, quantity: 2, minQuantity: 1,
    location: 'A栋101室-工具柜A2', responsiblePerson: '赵强', supplier: '博世电动工具', supplierPhone: '400-820-8788',
    warrantyPeriod: '1年', description: '专业级激光水平仪',
    images: ['https://picsum.photos/id/6/300/300'], status: 'available', createTime: '2025-03-10', updateTime: today,
    isConsumable: false, isEquipment: false, wearParts: []
  },
  {
    id: 'item-15', name: '签字笔（黑色）', model: '晨光K-35', categoryId: 'cat-3', categoryName: '实验耗材类',
    specification: '0.5mm黑色中性笔', purchaseDate: '2026-06-01', unitPrice: 3.5, quantity: 50, minQuantity: 20,
    location: 'B栋201室-文具柜', responsiblePerson: '刘梅', supplier: '晨光文具', supplierPhone: '400-888-7777',
    warrantyPeriod: '无', description: '办公用中性笔',
    images: ['https://picsum.photos/id/401/300/300'], status: 'available', createTime: '2026-06-01', updateTime: today,
    isConsumable: true, isEquipment: false, dailyUsage: 2, wearParts: []
  },
];

export default items;
