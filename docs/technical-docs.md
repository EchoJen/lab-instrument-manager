# 智能感知与农业机器人实验室仪器管理系统 — 技术文档

> **文档版本**: v1.0  
> **最后更新**: 2026-07-20  
> **技术栈**: Taro 4.1.9 + React 18 + TypeScript 5.0 + Sass  

---

## 目录

1. [项目概述](#1-项目概述)
2. [开发环境配置](#2-开发环境配置)
3. [项目架构设计](#3-项目架构设计)
4. [数据模型与类型系统](#4-数据模型与类型系统)
5. [路由与导航设计](#5-路由与导航设计)
6. [功能模块详述](#6-功能模块详述)
7. [数据持久化方案](#7-数据持久化方案)
8. [服务层接口规范](#8-服务层接口规范)
9. [UI 组件库](#9-ui-组件库)
10. [编码规范与最佳实践](#10-编码规范与最佳实践)
11. [兼容性处理策略](#11-兼容性处理策略)
12. [性能优化建议](#12-性能优化建议)
13. [测试验收标准](#13-测试验收标准)
14. [附录](#14-附录)

---

## 1. 项目概述

### 1.1 项目背景

实验室在日常运营中面临物品种类繁多（含机械设备、工具、耗材、生活用具等）、借出归还频繁、库存管理混乱等痛点。本项目旨在建立一套数字化的实验室物品管理系统，实现物品的全生命周期管理。

### 1.2 核心功能一览

| 编号 | 功能模块 | 优先级 | 复杂度 |
|------|----------|--------|--------|
| F01 | 用户认证与权限管理 | P0 | 中 |
| F02 | 物品 CRUD | P0 | 高 |
| F03 | 入库/出库登记 | P0 | 中 |
| F04 | 使用登记与归还 | P0 | 中 |
| F05 | 借出登记与归还 | P0 | 中 |
| F06 | 物品分类与搜索 | P1 | 低 |
| F07 | 库存动态查询 | P1 | 中 |
| F08 | 统计报表与导出 | P1 | 高 |
| F09 | 易损件管理 | P1 | 中 |
| F10 | 耗材分析看板 | P1 | 高 |
| F11 | 用户管理 | P1 | 中 |
| F12 | 自定义待办提醒 | P2 | 低 |
| F13 | 删除记录与恢复 | P2 | 低 |

### 1.3 技术选型依据

| 技术 | 版本 | 选型理由 |
|------|------|----------|
| Taro | 4.1.9 | 一套代码多端运行（微信小程序 + H5 + 支付宝小程序等） |
| React | 18.x | 成熟的组件化架构，Hooks 驱动状态管理 |
| TypeScript | 5.x | 静态类型检查，减少运行时错误 |
| Sass | — | CSS 预处理器，变量/mixin/嵌套提升样式维护性 |
| zustand | 4.5 | 轻量状态管理（~1KB），无需 Provider 包裹 |
| dayjs | 1.11 | 轻量日期处理（~2KB），替代 moment.js |

---

## 2. 开发环境配置

### 2.1 前置依赖

| 工具 | 版本要求 | 用途 |
|------|----------|------|
| Node.js | ≥ 18.x | JavaScript 运行时 |
| npm / yarn | npm ≥ 9.x | 包管理 |
| Taro CLI | ≥ 4.x | 项目脚手架与构建 |

### 2.2 环境搭建步骤

```bash
# 1. 安装 Taro CLI
npm install -g @tarojs/cli@4

# 2. 创建项目（如已克隆则跳过）
taro init my-project --template default

# 3. 安装依赖
cd my-project
npm install

# 4. 启动 H5 开发服务器
npm run dev:h5
# 访问 http://localhost:10086

# 5. 构建生产包
npm run build:h5
# 输出目录: dist/
```

### 2.3 项目目录结构

```
src/
├── pages/                      # 页面组件
│   ├── home/index.tsx          # 首页（Tab 页）
│   ├── items/index.tsx         # 物品列表（Tab 页）
│   ├── mine/index.tsx          # 我的（Tab 页）
│   ├── login/index.tsx         # 登录
│   ├── item-detail/index.tsx   # 物品详情
│   ├── item-form/index.tsx     # 物品新增/编辑
│   ├── stock-in/index.tsx      # 入库登记
│   ├── stock-out/index.tsx     # 出库登记
│   ├── usage-form/index.tsx    # 使用登记
│   ├── lending-form/index.tsx  # 借出登记
│   ├── return-form/index.tsx   # 归还登记
│   ├── stock/index.tsx         # 库存动态
│   ├── reports/index.tsx       # 统计报表
│   ├── wear-parts/index.tsx    # 易损件管理
│   ├── consumable-analysis/    # 耗材分析
│   ├── user-manage/index.tsx   # 用户管理
│   ├── system-settings/index.tsx # 关于我们
│   └── delete-records/index.tsx # 删除记录
│
├── services/                   # 服务层
│   ├── authService.ts          # 认证服务
│   ├── itemService.ts          # 物品与记录服务
│   ├── todoService.ts          # 待办服务
│   ├── deleteService.ts        # 删除记录服务
│   ├── exportService.ts        # 报表导出服务
│   ├── persistenceService.ts   # 持久化服务
│   └── cloud.ts                # 云函数封装
│
├── components/                 # 通用组件
│   ├── SearchBar/              # 搜索栏
│   ├── ItemCard/               # 物品卡片
│   └── StatCard/               # 统计卡片
│
├── data/                       # 数据层
│   ├── items.ts                # 物品预设数据
│   ├── categories.ts           # 分类预设数据
│   ├── users.ts                # 用户预设数据
│   ├── stockRecords.ts         # 出入库记录
│   ├── usageRecords.ts         # 使用记录
│   ├── lendingRecords.ts       # 借出记录
│   ├── todos.ts                # 待办预设数据
│   └── statistics.ts           # 统计数据（含图表计算）
│
├── types/                      # 类型定义
│   └── index.ts
│
└── styles/                     # 全局样式
    ├── variables.scss          # 变量与 mixin
    ├── theme.scss              # 主题配色
    └── compat.scss             # 兼容性样式
```

### 2.4 开发服务器命令

```bash
# H5 开发（最常用，热重载）
npm run dev:h5

# 微信小程序开发
npm run dev:weapp

# H5 生产构建
npm run build:h5

# 代码类型检查
npx tsc --noEmit
```

---

## 3. 项目架构设计

### 3.1 分层架构图

```
┌──────────────────────────────────────────────────┐
│                   页面层 (pages)                   │
│  home  items  mine  login  stock  reports  ...    │
│         负责 UI 渲染 + 用户交互 + 导航              │
├──────────────────────────────────────────────────┤
│                  组件层 (components)               │
│      SearchBar  ItemCard  StatCard                │
│         可复用的 UI 片段，纯展示逻辑                  │
├──────────────────────────────────────────────────┤
│                  服务层 (services)                 │
│ authService  itemService  todoService  ...        │
│    业务逻辑编排 + 数据校验 + 调用持久化               │
├──────────────────────────────────────────────────┤
│                  数据层 (data + persistence)       │
│   data/(预设数据)  ←→  persistenceService(localStorage)│
│       内存数据源 + localStorage 双向同步              │
├──────────────────────────────────────────────────┤
│                  类型层 (types)                    │
│           User  Item  Record  Statistics           │
│      全局类型定义，所有层共享                          │
└──────────────────────────────────────────────────┘
```

### 3.2 数据流方向

```
用户操作 → 页面组件 (onClick/onSubmit)
              ↓
         服务层函数 (getItems / createItem)
              ↓
         数据验证 (validateItem)
              ↓
         内存数据源修改 (data/ 中的数组)
              ↓
         persistenceService.saveData()
              ↓
         localStorage 写入 (浏览器持久化)
```

**关键约定：**
- 页面组件不得直接修改 `data/` 模块的数据，必须通过服务层
- 服务层负责数据验证、业务编排、持久化触发
- 数据层只提供预设数据和被持久化数据替换后的引用

### 3.3 模块初始化顺序

```
app 启动 → persistenceService.checkDataVersion()
              ↓ (版本检查通过)
         authService.ts 初始化
              ↓ (加载用户数据 + 执行迁移)
         itemService.ts 初始化
              ↓ (加载物品/记录 + 逾期检测)
         todoService.ts 初始化
              ↓ (加载待办数据)
         deleteService.ts 初始化
              ↓
         路由渲染 → 页面组件的 useDidShow
```

---

## 4. 数据模型与类型系统

### 4.1 核心实体关系

```
User (1) ──── creates ────> Item (N)
User (1) ──── operates ───> StockRecord (N)
Item (1) ──── has ─────────> WearPart (N)
Item (1) ──── has ─────────> UsageRecord (N)
Item (1) ──── has ─────────> LendingRecord (N)
Category (1) ── contains ──> Item (N)
```

### 4.2 关键类型定义

```typescript
// 用户
interface User {
  id: string;
  name: string;
  password: string;
  avatar: string;
  role: 'admin' | 'user' | 'visitor';
  phone: string;
  email: string;
  department: string;
  createTime: string;
}

// 物品
interface Item {
  id: string;
  name: string;           // 物品名称（必填）
  model: string;          // 型号规格（必填）
  categoryId: string;
  categoryName: string;
  specification: string;  // 规格描述
  quantity: number;
  minQuantity: number;    // 最低库存预警
  location: string;
  status: ItemStatus;     // available | in_use | borrowed | maintenance | scrap
  isConsumable: boolean;
  isEquipment: boolean;
  wearParts: WearPart[];  // 设备关联的易损件
  createdBy?: string;     // 创建者用户ID
}

// 借出记录
interface LendingRecord {
  id: string;
  itemId: string;
  itemName: string;
  borrower: string;
  lendTime: string;
  expectedReturnTime: string;
  actualReturnTime: string;
  status: 'lending' | 'returned' | 'overdue';
}

// 待办项
interface TodoItem {
  id: string;
  content: string;
  status: 'pending' | 'completed';
  createTime: string;
  completeTime?: string;
}

// 统计数据
interface Statistics {
  totalItems: number;
  totalCategories: number;
  availableItems: number;
  inUseItems: number;
  borrowedItems: number;
  lowStockItems: number;
  overdueLendings: number;
  monthlyStockIn: number;
  monthlyStockOut: number;
}
```

完整类型定义见 `src/types/index.ts`。

### 4.3 枚举与常量

```typescript
// 物品状态
type ItemStatus = 'available' | 'in_use' | 'borrowed' | 'maintenance' | 'scrap';

// 用户角色
type UserRole = 'admin' | 'user' | 'visitor';

// 借出状态
type LendingStatus = 'lending' | 'returned' | 'overdue';

// 出入库类型
type StockType = 'in' | 'out';

// 易损件状态
type WearPartStatus = 'normal' | 'warning' | 'overdue';

// 待办状态
type TodoStatus = 'pending' | 'completed';
```

---

## 5. 路由与导航设计

### 5.1 Tab 导航（底部导航栏）

```typescript
// src/app.config.ts
tabBar: {
  custom: false,
  color: '#666',
  selectedColor: '#165dff',
  list: [
    { pagePath: 'pages/home/index', text: '首页', iconPath: '...', selectedIconPath: '...' },
    { pagePath: 'pages/items/index', text: '物品', iconPath: '...', selectedIconPath: '...' },
    { pagePath: 'pages/mine/index',  text: '我的', iconPath: '...', selectedIconPath: '...' },
  ]
}
```

### 5.2 页面路由总表

| 路径 | 导航类型 | 参数 | 权限 |
|------|----------|------|------|
| `/pages/login/index` | `reLaunch`/`navigateTo` | — | 未登录 |
| `/pages/home/index` | Tab 切换 | — | 已登录 |
| `/pages/items/index` | Tab 切换 | — | 已登录 |
| `/pages/mine/index` | Tab 切换 | — | 已登录 |
| `/pages/item-detail/index` | `navigateTo` | `id` (物品ID) | 已登录 |
| `/pages/item-form/index` | `navigateTo` | `id?` (编辑时传入) | 管理员 |
| `/pages/stock-in/index` | `navigateTo` | — | 已登录 |
| `/pages/stock-out/index` | `navigateTo` | — | 已登录 |
| `/pages/usage-form/index` | `navigateTo` | — | 已登录 |
| `/pages/lending-form/index` | `navigateTo` | — | 已登录 |
| `/pages/return-form/index` | `navigateTo` | — | 已登录 |
| `/pages/stock/index` | `navigateTo` | — | 已登录 |
| `/pages/reports/index` | `navigateTo` | — | 已登录 |
| `/pages/wear-parts/index` | `navigateTo` | — | 管理员 |
| `/pages/consumable-analysis/index` | `navigateTo` | — | 已登录 |
| `/pages/user-manage/index` | `navigateTo` | — | 管理员 |
| `/pages/system-settings/index` | `navigateTo` | — | 已登录 |
| `/pages/delete-records/index` | `navigateTo` | — | 管理员 |

### 5.3 导航方式选择规则

| 场景 | 使用 API | 原因 |
|------|----------|------|
| Tab 切换 | `Taro.switchTab()` | 原生 Tab 切换，保持底部导航状态 |
| 进入详情页 | `Taro.navigateTo()` | 堆栈式导航，支持返回 |
| 退出登录 | `Taro.reLaunch()` | 清除页面堆栈，回登录页 |
| 表单提交后 | `Taro.navigateBack()` | 返回上一页 |

---

## 6. 功能模块详述

### 6.1 用户认证模块 (F01)

#### 6.1.1 设计说明

采用 localStorage 会话机制，登录后将当前用户信息写入 `lab_auth_session` 键。每次应用启动时检查会话是否存在且有效。

#### 6.1.2 认证流程

```
login.tsx
  └─ 用户提交用户名+密码
       └─ authService.login(username, password)
            ├─ 遍历 users 数组匹配用户名或手机号
            ├─ 验证密码（兼容旧数据无 password 字段时使用默认密码 lab123）
            ├─ 写入会话到 localStorage (lab_auth_session)
            └─ 返回 { success, message, user? }
```

#### 6.1.3 关键代码

```typescript
// src/services/authService.ts
export async function login(username: string, password: string) {
  const user = users.find(u => u.name === username || u.phone === username);
  if (!user) return { success: false, message: '用户名或密码错误' };
  const validPassword = user.password ? password === user.password : password === 'lab123';
  if (!validPassword) return { success: false, message: '用户名或密码错误' };
  // 保存会话
  localStorage.setItem(SESSION_KEY, JSON.stringify({ currentUser: user, isLoggedIn: true, loginTime: new Date() }));
  return { success: true, message: '登录成功', user };
}
```

### 6.2 物品管理模块 (F02-F06)

#### 6.2.1 状态转换图

```
                    ┌──────────┐
                    │  在库可用  │
                    │ available │
                    └────┬─────┘
                  ┌──────┼────────┐
                  ▼      ▼        ▼
            ┌────────┐ ┌─────┐ ┌──────┐
            │ 使用中  │ │已借出│ │报废  │
            │ in_use │ │bor- │ │scrap │
            └───┬────┘ │owed │ └──────┘
                │      └──┬──┘
                └────┬────┘
                     ▼
                ┌──────────┐
                │  在库可用  │
                │ available │
                └──────────┘
```

#### 6.2.2 物品搜索与筛选

```typescript
// 搜索参数
interface GetItemsParams {
  categoryId?: string;    // 按分类
  keyword?: string;       // 按名称/型号/位置模糊搜索
  status?: ItemStatus;    // 按状态
  createdBy?: string;     // 按创建者
}
```

搜索实现：在 `itemService.ts` 中通过 `filter()` + `includes()` 对内存数组执行多条件过滤。

#### 6.2.3 物品新建/编辑校验规则

```typescript
// src/services/itemService.ts
export function validateItem(data: Partial<Item>): string[] {
  const errors: string[] = [];
  if (!data.name || !data.name.trim()) errors.push('物品名称不能为空');
  if (!data.model || !data.model.trim()) errors.push('型号规格不能为空');
  if (data.quantity !== undefined && data.quantity < 0) errors.push('数量不能为负数');
  if (data.minQuantity !== undefined && data.minQuantity < 0) errors.push('最低库存不能为负数');
  return errors;
}
```

### 6.3 出入库模块 (F03)

#### 6.3.1 入库流程

```
stock-in/index.tsx
  └─ loadItems() → 获取所有物品列表
  └─ 用户选择物品、输入数量、用途
  └─ handleSubmit()
       ├─ 校验数量 > 0
       ├─ itemService.createStockRecord({ type: 'in', quantity, itemId, ... })
       │    ├─ 更新物品 quantity += 入库数量
       │    ├─ 生成 StockRecord 并加入数组
       │    └─ 持久化库存
       └─ Taro.showToast('入库成功')
```

#### 6.3.2 出库流程

```
stock-out/index.tsx
  └─ loadItems() → 获取所有物品
  └─ 用户选择物品、输入数量、用途
  └─ handleSubmit()
       ├─ 校验 quantity <= currentItem.quantity（出库不能超库存）
       ├─ itemService.createStockRecord({ type: 'out', quantity, itemId, ... })
       │    ├─ 更新物品 quantity -= 出库数量
       │    ├─ 生成 StockRecord
       │    └─ 持久化
       └─ Taro.showToast('出库成功')
```

### 6.4 使用/借出/归还模块 (F04-F05)

#### 6.4.1 使用登记

| 字段 | 类型 | 说明 |
|------|------|------|
| itemId | string | 选择物品（仅 available / in_use 状态） |
| userId | string | 使用人 |
| startTime | string | 开始时间 |
| endTime | string | 结束时间 |
| purpose | string | 使用目的 |
| beforeStatus | string | 使用前状态 |
| afterStatus | string | 使用后状态 |

**业务逻辑：** 提交后将物品状态更新为 `in_use`。

#### 6.4.2 借出登记

| 字段 | 类型 | 说明 |
|------|------|------|
| itemId | string | 选择物品（仅 available 状态） |
| borrower | string | 借用人 |
| lendTime | string | 借出时间 |
| expectedReturnTime | string | 预计归还时间 |

**业务逻辑：** 提交后将物品状态更新为 `borrowed`。

#### 6.4.3 归还处理

```typescript
// src/services/itemService.ts
export async function returnLending(id: string, actualReturnTime: string, itemStatus: string) {
  const record = lendingRecords.find(r => r.id === id);
  if (!record) throw new Error('记录不存在');
  record.status = 'returned';
  record.actualReturnTime = actualReturnTime;
  // 恢复物品状态为 available
  const item = items.find(i => i.id === record.itemId);
  if (item) item.status = 'available';
  persistLendingRecords();
}
```

### 6.5 逾期检测模块

#### 6.5.1 触发时机

1. **模块初始化时** — `itemService.ts` 启动时自动执行
2. **页面显示时** — `home/index.tsx` 的 `useDidShow` 中调用
3. **我的页面显示时** — `mine/index.tsx` 的 `useDidShow` 中调用

#### 6.5.2 检测逻辑

```typescript
export function checkOverdueLendings(): number {
  const today = new Date().toISOString().slice(0, 10);
  let updatedCount = 0;
  lendingRecords.forEach(r => {
    if (r.status === 'lending' && r.expectedReturnTime < today) {
      r.status = 'overdue';
      updatedCount++;
    }
  });
  if (updatedCount > 0) persistLendingRecords();
  return updatedCount;
}
```

### 6.6 统计报表模块 (F08)

#### 6.6.1 图表类型

| 图表 | 实现方式 | 数据来源 |
|------|----------|----------|
| 分类分布柱状图 | 纯 CSS flex 柱状条 | `computeCategoryDistribution()` |
| 月度出入库柱状图 | 纯 CSS flex 柱状条 | `computeMonthlyStock()` |
| 使用频率排行 | 纯 CSS flex 柱状条 | `computeUsageFrequency()` |
| 耗材近30天趋势 | SVG `<polyline>` + `<path>` (面积) | 按日聚合使用记录 |
| 近7天周统计 | CSS div 柱状图 | 按日聚合 |
| 近4周月分布 | CSS `conic-gradient` 饼图 | 按周聚合 |

#### 6.6.2 导出功能

```typescript
// src/services/exportService.ts
exportService.exportCategoryDistribution()  // → 下载 CSV
exportService.exportMonthlyStock()           // → 下载 CSV
exportService.exportUsageFrequency()         // → 下载 CSV
exportService.exportAsPng(elementId, filename) // → html2canvas 截图
```

### 6.7 自定义待办模块 (F12)

#### 6.7.1 CRUD API

| 操作 | 函数 | 说明 |
|------|------|------|
| 查询 | `getTodos()` | 返回排序后的列表（未完成在前，按创建时间降序） |
| 新增 | `addTodo(content)` | 生成 ID、记录创建时间 |
| 修改 | `updateTodo(id, content)` | 更新内容 |
| 切换状态 | `toggleTodo(id)` | pending ↔ completed |
| 删除 | `deleteTodo(id)` | 从数组中移除 |

#### 6.7.2 UI 交互

首页快捷操作下方展示"自定义待办"区域：

```
┌─ 自定义待办 ────────────────── [+ 新增] ─┐
│ ○ 检查实验器材库存      创建于 2026-07-15  │ ✏️ 🗑️
│ ○ 提交本月使用报告      创建于 2026-07-16  │ ✏️ 🗑️
│ ✓ 联系供应商维修3D打印机 完成于 2026-07-18  │ ✏️ 🗑️
└───────────────────────────────────────────┘
```

- 未完成项：左侧圆形复选框（点击切换为已完成）+ 正常文本
- 已完成项：左侧绿色对勾 + 灰色删除线文本
- 每项右侧：编辑按钮（✏️）和删除按钮（🗑️）
- 删除时弹出确认弹窗

---

## 7. 数据持久化方案

### 7.1 架构设计

```
内存数据源 (data/ 模块数组)
     ↕ 双向同步
persistenceService (loadData / saveData / mergeWithSaved)
     ↕ JSON 序列化
localStorage (浏览器端)
```

### 7.2 存储键名

```typescript
export const STORAGE_KEYS = {
  ITEMS:            'lab_data_items',
  STOCK_RECORDS:    'lab_data_stock_records',
  USAGE_RECORDS:    'lab_data_usage_records',
  LENDING_RECORDS:  'lab_data_lending_records',
  USERS:            'lab_data_users',
  DELETE_RECORDS:   'lab_data_delete_records',
  TODOS:            'lab_data_todos',
} as const;
```

### 7.3 数据版本管理

```typescript
const DATA_VERSION_KEY = 'lab_data_version';
const CURRENT_DATA_VERSION = 2;

// 模块加载时自动执行
function checkDataVersion(): void {
  const storedVersion = localStorage.getItem(DATA_VERSION_KEY);
  if (storedVersion !== String(CURRENT_DATA_VERSION)) {
    // 版本不匹配 → 清除所有旧数据
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
    localStorage.setItem(DATA_VERSION_KEY, String(CURRENT_DATA_VERSION));
  }
}
```

**版本升级说明：**

| 版本 | 变更内容 |
|------|----------|
| 1 (初始) | 首次发布 |
| 2 | 新增迁移逻辑：修正 ADMIN 部门字段、清除电话号码；新增 `TODOS` 存储键 |

### 7.4 合并策略

`mergeWithSaved()` 将持久化数据与预设数据按 `id` 去重合并：

```typescript
function mergeWithSaved<T extends { id: string }>(saved: T[], defaults: T[]): T[] {
  if (!saved || saved.length === 0) return defaults;
  const savedMap = new Map(saved.map(s => [s.id, s]));
  const merged = [...defaults];
  const defaultIds = new Set(defaults.map(d => d.id));
  saved.forEach(s => {
    if (!defaultIds.has(s.id)) {
      merged.push(s);  // 用户新增的记录追加到末尾
    }
  });
  return merged.map(m => savedMap.get(m.id) || m); // 用持久化数据覆盖预设
}
```

### 7.5 数据迁移策略

在 `authService.ts` 模块初始化时执行数据迁移：

```typescript
const adminUser = users.find(u => u.name === 'ADMIN');
if (adminUser) {
  const needsMigrate = adminUser.department !== '智能感知实验室' || !adminUser.password || adminUser.phone === '13900000006';
  if (needsMigrate) {
    adminUser.department = '智能感知实验室';
    adminUser.password = 'Jie524543';
    adminUser.phone = '';
    saveUsers();
  }
}
```

---

## 8. 服务层接口规范

### 8.1 authService 接口

```typescript
// 认证
login(username: string, password: string)          → Promise<{ success, message, user? }>
logout()                                            → Promise<void>
getCurrentUser()                                    → Promise<User | null>

// 同步查询
getSessionUserSync()                                → User | null
getCurrentUserId()                                  → string | null
isLoggedInSync()                                    → boolean
saveUsers()                                         → void
```

### 8.2 itemService 接口

```typescript
// 物品
getItems(params?: GetItemsParams)                   → Promise<Item[]>
getItemDetail(id: string)                           → Promise<Item | null>
createItem(data: Partial<Item>)                     → Promise<Item>
updateItem(id: string, data: Partial<Item>)         → Promise<Item>
deleteItem(id: string)                              → Promise<boolean>
validateItem(data: Partial<Item>)                   → string[]

// 分类
getCategories()                                     → Promise<Category[]>

// 出入库
getStockRecords(params?: { type?: StockType })      → Promise<StockRecord[]>
createStockRecord(record: Partial<StockRecord>)     → Promise<StockRecord>

// 使用记录
getUsageRecords()                                   → Promise<UsageRecord[]>
createUsageRecord(record: Partial<UsageRecord>)     → Promise<UsageRecord>

// 借出记录
getLendingRecords(params?: { status?: string })     → Promise<LendingRecord[]>
createLendingRecord(record: Partial<LendingRecord>) → Promise<LendingRecord>
returnLending(id, actualReturnTime, itemStatus)     → Promise<boolean>

// 逾期检测
checkOverdueLendings()                              → number
persistLendingRecords()                             → boolean
```

### 8.3 todoService 接口

```typescript
getTodos()                                          → TodoItem[]
getPendingTodos()                                   → TodoItem[]
addTodo(content: string)                            → TodoItem
updateTodo(id: string, content: string)             → boolean
toggleTodo(id: string)                              → 'pending' | 'completed' | null
deleteTodo(id: string)                              → boolean
```

### 8.4 persistenceService 接口

```typescript
saveData<T>(key: string, data: T)                   → boolean
loadData<T>(key: string, defaultData: T)            → T
removeData(key: string)                              → void
mergeWithSaved<T extends { id: string }>(saved, defaults) → T[]
clearAllData()                                       → void
checkDataVersion()                                   → void
```

### 8.5 接口调用规范

```typescript
// ✅ 正确：通过服务层调用
getItems({ keyword: '螺丝刀' }).then(items => {
  setItems(items);
});

// ❌ 错误：直接访问数据层
import { items } from '@/data/items';
setItems(items.filter(i => i.name.includes('螺丝刀')));
```

---

## 9. UI 组件库

### 9.1 SearchBar (搜索栏)

```tsx
// props
interface SearchBarProps {
  value: string;
  placeholder?: string;
  onChange: (value: string) => void;
  onSearch?: (value: string) => void;
}

// 用法
<SearchBar value={keyword} placeholder="搜索物品名称/型号/位置" onChange={setKeyword} onSearch={handleSearch} />
```

内部包含输入框、搜索图标、清除按钮。支持输入时实时过滤和确认键触发搜索两种模式。

### 9.2 ItemCard (物品卡片)

```tsx
// 用法
<ItemCard
  id={item.id}
  name={item.name}
  model={item.model}
  categoryName={item.categoryName}
  quantity={item.quantity}
  minQuantity={item.minQuantity}
  location={item.location}
  status={item.status}
  onClick={() => handleCardClick(item.id)}
/>
```

状态标签映射：

| 状态 | 标签文字 | 颜色 |
|------|----------|------|
| `available` | 可用 | 蓝色 |
| `in_use` | 使用中 | 橙色 |
| `borrowed` | 已借出 | 紫色 |
| `maintenance` | 维护中 | 灰色 |
| `scrap` | 报废 | 红色 |

### 9.3 StatCard (统计卡片)

```tsx
// 用法 (3×2 网格内使用)
<StatCard title="物品总数" value={15} unit="件" color="#165dff" onClick={() => handleStatClick('all')} />
```

---
## 10. 编码规范与最佳实践

### 10.1 命名规范

| 类别 | 规范 | 示例 |
|------|------|------|
| 组件 | PascalCase | `SearchBar`, `ItemCard` |
| 函数/变量 | camelCase | `getItems`, `overdueCount` |
| 类型/接口 | PascalCase | `User`, `LendingRecord` |
| 文件 | kebab-case | `auth-service.ts` (服务层建议) |
| CSS 类名 | camelCase (CSS Modules) | `styles.pendingBadge` |
| 常量 | UPPER_SNAKE_CASE | `SESSION_KEY`, `CURRENT_DATA_VERSION` |
| 事件处理 | `handle` + 动词/名词 | `handleSubmit`, `handleAvatarClick` |

### 10.2 组件编写规范

```tsx
// ✅ 推荐的组件结构
import React, { useState } from 'react';
import { View, Text } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import styles from './index.module.scss';
import { someService } from '@/services/someService';
import { SomeType } from '@/types';

const MyComponent: React.FC = () => {
  // 1. 状态定义
  const [data, setData] = useState<SomeType[]>([]);

  // 2. 生命周期/副作用
  useDidShow(() => {
    loadData();
  });

  // 3. 事件处理函数
  const loadData = async () => {
    const result = await someService();
    setData(result);
  };

  const handleClick = () => {
    // ...
  };

  // 4. 渲染
  return (
    <View className={styles.container}>
      <Text onClick={handleClick}>{data.length}</Text>
    </View>
  );
};

export default MyComponent;
```

### 10.3 错误处理规范

```typescript
// ✅ async/await 模式：try-catch
try {
  await createItem(formData);
  Taro.showToast({ title: '创建成功', icon: 'success' });
} catch (err) {
  console.error('[ItemForm] Create failed:', err);
  Taro.showToast({ title: err.message || '操作失败', icon: 'error' });
}

// ✅ Promise 模式：.catch()
getItems({ keyword }).then(data => {
  setItems(data);
}).catch(err => {
  console.warn('[Home] Failed to load items:', err);
  setItems([]);  // 兜底空数据
});
```

**重要：** 所有 Promise 链必须附加 `.catch()` 处理，防止未捕获的 Promise 拒绝导致 `Error: [object Object]`。

### 10.4 样式编写规范

```scss
// ✅ 使用 CSS Modules + SCSS 变量
@use '@/styles/variables.scss' as *;

.myComponent {
  padding: $spacing-md;
  background: $color-bg-card;

  .title {
    font-size: $font-size-lg;
    color: $color-text-primary;
  }

  &:active {
    opacity: 0.8;  // 点击反馈
  }
}
```

**变量引用原则：** 不允许直接写颜色值，必须使用 `$color-*` / `$spacing-*` / `$font-size-*` 等变量。

### 10.5 数据操作规范

```typescript
// ✅ 新增数据：通过服务层
const newTodo = addTodo(content);

// ✅ 修改数据：通过服务层
updateTodo(id, newContent);

// ✅ 删除数据：先确认后删除
Taro.showModal({ ... }).then(res => {
  if (res.confirm) {
    deleteTodo(id);
    setTodos(getTodos());  // 重新获取刷新视图
  }
});

// ❌ 禁止：直接修改 data/ 模块中的数据（应由服务层负责）
```

---

## 11. 兼容性处理策略

### 11.1 跨平台兼容

| 问题 | 策略 |
|------|------|
| `localStorage` 不可用 | `persistenceService.getStorage()` 兜底返回 `null`，所有操作降级 |
| `Taro.chooseImage` 不可用 | 移除头像功能（H5 和部分小程序环境不确定） |
| 沙箱环境 storage 限制 | 数据版本号机制，异常数据自动清除 |
| 小程序与 H5 路由差异 | 统一使用 `@tarojs/taro` 的 API，不直接使用 `window.location` |

### 11.2 数据向前兼容

```typescript
// 兼容旧数据缺少 password 字段
const validPassword = user.password ? password === user.password : password === 'lab123';
```

### 11.3 样式兼容

- 使用 `env(safe-area-inset-bottom)` 适配全面屏底部安全区域
- 使用 `@use` 替代 `@import`（Sass 现代语法）
- 图片使用 `object-fit: cover` 确保裁剪不拉伸

---

## 12. 性能优化建议

### 12.1 当前已实现

| 优化项 | 说明 |
|--------|------|
| 内存数据源 | 避免频繁 localStorage 读取，数据常驻内存 |
| 延迟加载 | `getItems()` 内部 `await delay(300)` 模拟加载状态 |
| 条件渲染 | `{pendings.length > 0 && <PendingList />}` 减少 DOM 节点 |
| CSS Modules | 避免样式全局污染，减少选择器计算量 |

### 12.2 可进一步优化

```typescript
// 1. useMemo 缓存计算结果（数据量增长时启用）
const overdueCount = useMemo(() =>
  lendingRecords.filter(r => r.status === 'overdue' || r.status === 'lending').length,
[lendingRecords]);

// 2. 懒加载图表（首页非首屏内容）
const TodoSection = React.lazy(() => import('./TodoSection'));

// 3. 数据量 > 1000 时启用虚拟列表
// 考虑使用 @tarojs/components 的 VirtualList

// 4. 防抖搜索（输入框实时搜索时）
const debouncedSearch = useRef(
  debounce((value: string) => {
    handleSearch(value);
  }, 300)
).current;
```

### 12.3 构建优化

```bash
# 1. 分包加载（微信小程序）
# app.config.ts
{
  "subPackages": [
    {
      "root": "pages/reports/",
      "pages": ["index"]
    }
  ]
}

# 2. Taro 编译优化
# config/index.js
{
  mini: {
    terser: { enable: true },
    csso: { enable: true }
  }
}
```

---

## 13. 测试验收标准

### 13.1 功能测试用例

| 模块 | 测试项 | 预期结果 |
|------|--------|----------|
| 登录 | 输入正确用户名密码 | 成功登录，跳转到首页 |
| 登录 | 输入错误密码 | 提示"用户名或密码错误" |
| 物品 | 新增物品（填写所有必填项） | 创建成功，列表可见 |
| 物品 | 新增物品（名称为空） | 提示"物品名称不能为空" |
| 入库 | 入库数量为 0 或负数 | 提示"数量必须大于 0" |
| 出库 | 出库数量 > 当前库存 | 提示"出库数量不能大于库存" |
| 借出 | 选择已借出状态的物品 | 不可选（过滤逻辑） |
| 逾期 | 创建 expectedReturnTime 为昨天的记录 | 下次检测时自动标记为 overdue |
| 待办 | 新增空白内容 | 提示"请输入待办内容" |
| 待办 | 删除待办 | 弹出确认弹窗，确认后删除 |
| 数据 | 刷新页面后查看数据 | 与刷新前一致（持久化验证） |

### 13.2 兼容性测试矩阵

| 平台 | 测试项 | 状态 |
|------|--------|------|
| H5 (Chrome) | 所有功能 | ✅ |
| H5 (Safari) | 所有功能 | 待测试 |
| 微信小程序 | 所有功能 | 待测试 |
| 支付宝小程序 | 核心功能 | 待测试 |

### 13.3 性能验收标准

| 指标 | 目标值 |
|------|--------|
| 首页首次渲染时间 | < 2s |
| 页面切换响应 | < 300ms |
| 列表滚动帧率 | ≥ 55fps |
| 构建产物体积 | < 2MB |
| localStorage 存储量 | < 5MB |

### 13.4 代码质量验收

```bash
# 验收命令
npm run build:h5                # 构建通过，无 error
npx tsc --noEmit                # 类型检查通过，无 error
# 手动检查：
# - 所有 .catch() 已添加
# - 无 console.log 遗留
# - 无 TODO/FIXME 未处理
```

---

## 14. 附录

### 14.1 关键第三方依赖

| 包名 | 版本 | 用途 |
|------|------|------|
| `@tarojs/taro` | ^4.1.9 | 跨平台框架 |
| `@tarojs/components` | ^4.1.9 | 跨平台 UI 组件 |
| `zustand` | ^4.5.0 | 状态管理 |
| `dayjs` | ^1.11.10 | 日期处理 |
| `classnames` | ^2.5.0 | 条件 class 拼接 |
| `html2canvas` | ^1.4.1 | 报表导出 PNG |

### 14.2 常见问题 FAQ

**Q: 为什么数据刷新后丢失了？**

A: 检查 `persistLendingRecords()` 或 `saveData()` 是否被调用。标记归还、创建记录等操作后需显式调用持久化函数。

**Q: 为什么首页逾期统计不准确？**

A: `checkOverdueLendings()` 需在页面 `useDidShow` 中调用。确认该函数在模块加载时和页面显示时都被执行。

**Q: 如何清空所有数据恢复初始状态？**

A: 删除 localStorage 中所有 `lab_data_*` 键，或递增 `CURRENT_DATA_VERSION` 触发自动清理。

**Q: 添加新页面需要哪些步骤？**

1. 在 `app.config.ts` 的 `pages` 数组中注册路径
2. 创建 `src/pages/new-page/index.tsx` + `index.module.scss`
3. 如需 Tab 导航，在 `tabBar.list` 中添加
4. 在页面中使用 `Taro.navigateTo` 或 `Taro.switchTab` 导航

### 14.3 文档更新记录

| 版本 | 日期 | 更新内容 | 作者 |
|------|------|----------|------|
| v1.0 | 2026-07-20 | 初始版本，涵盖完整技术文档 | — |
