const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  try {
    const { categoryId, keyword, status } = event
    let query = {}

    if (categoryId) query.categoryId = categoryId
    if (status) query.status = status
    if (keyword) {
      query.$or = [
        { name: db.RegExp({ regexp: keyword, options: 'i' }) },
        { model: db.RegExp({ regexp: keyword, options: 'i' }) },
        { location: db.RegExp({ regexp: keyword, options: 'i' }) },
      ]
    }

    const result = await db.collection('items').where(query).orderBy('updateTime', 'desc').get()
    return { code: 0, message: 'success', data: result.data }
  } catch (err) {
    console.error('[getItems] error:', err)
    return { code: -1, message: err.message || '服务异常', data: null }
  }
}
