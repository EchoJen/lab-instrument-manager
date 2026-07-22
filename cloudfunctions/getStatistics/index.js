const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  try {
    const itemsCount = await db.collection('items').count()
    const categoriesCount = await db.collection('categories').count()
    const availableCount = await db.collection('items').where({ status: 'available' }).count()
    const inUseCount = await db.collection('items').where({ status: 'in_use' }).count()
    const borrowedCount = await db.collection('items').where({ status: 'borrowed' }).count()
    const lowStockItems = await db.collection('items').where({ quantity: db.command.lte(db.command._expr('$minQuantity')) }).count()

    return {
      code: 0,
      message: 'success',
      data: {
        totalItems: itemsCount.total,
        totalCategories: categoriesCount.total,
        availableItems: availableCount.total,
        inUseItems: inUseCount.total,
        borrowedItems: borrowedCount.total,
        lowStockItems: lowStockItems.total,
      }
    }
  } catch (err) {
    console.error('[getStatistics] error:', err)
    return { code: -1, message: err.message || '服务异常', data: null }
  }
}
