const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  try {
    const { itemId, type, quantity, operator, purpose, remark } = event
    const wxContext = cloud.getWXContext()

    const result = await db.collection('stockRecords').add({
      data: {
        itemId, type, quantity, operator,
        operatorId: wxContext.OPENID,
        operationTime: db.serverDate(),
        purpose, remark,
        receiptNo: `${type === 'in' ? 'RK' : 'CK'}-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${Date.now()}`,
        _openid: wxContext.OPENID,
      }
    })

    // 更新物品数量
    const item = await db.collection('items').doc(itemId).get()
    if (item.data) {
      const newQuantity = type === 'in'
        ? item.data.quantity + quantity
        : item.data.quantity - quantity
      await db.collection('items').doc(itemId).update({ data: { quantity: newQuantity } })
    }

    return { code: 0, message: 'success', data: result._id }
  } catch (err) {
    console.error('[createStockRecord] error:', err)
    return { code: -1, message: err.message || '服务异常', data: null }
  }
}
