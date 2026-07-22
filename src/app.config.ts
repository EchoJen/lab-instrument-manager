export default defineAppConfig({
  pages: [
    'pages/login/index',
    'pages/home/index',
    'pages/items/index',
    'pages/stock/index',
    'pages/reports/index',
    'pages/mine/index',
    'pages/item-detail/index',
    'pages/item-form/index',
    'pages/stock-in/index',
    'pages/stock-out/index',
    'pages/usage-form/index',
    'pages/lending-form/index',
    'pages/return-form/index',
    'pages/wear-parts/index',
    'pages/consumable-analysis/index',
    'pages/user-manage/index',
    'pages/delete-records/index',
    'pages/system-settings/index',
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#165dff',
    navigationBarTitleText: '智能感知与农业机器人实验室仪器管理系统',
    navigationBarTextStyle: 'white'
  },
  tabBar: {
    color: '#86909c',
    selectedColor: '#165dff',
    backgroundColor: '#ffffff',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '首页'
      },
      {
        pagePath: 'pages/items/index',
        text: '物品'
      },
      {
        pagePath: 'pages/mine/index',
        text: '我的'
      }
    ]
  }
})
