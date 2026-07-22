const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  try {
    const result = await db.collection('categories').orderBy('sortOrder', 'asc').get()
    return { code: 0, message: 'success', data: result.data }
  } catch (err) {
    console.error('[getCategories] error:', err)
    return { code: -1, message: err.message || '服务异常', data: null }
  }
}
