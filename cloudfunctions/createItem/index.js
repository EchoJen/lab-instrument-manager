const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  try {
    const wxContext = cloud.getWXContext()
    const { name, model, categoryId, categoryName, specification, purchaseDate, unitPrice, quantity, minQuantity, location, responsiblePerson, supplier, supplierPhone, warrantyPeriod, description, isConsumable, isEquipment } = event

    const result = await db.collection('items').add({
      data: {
        name, model, categoryId, categoryName, specification,
        purchaseDate, unitPrice, quantity, minQuantity,
        location, responsiblePerson, supplier, supplierPhone,
        warrantyPeriod, description, isConsumable, isEquipment,
        images: [],
        status: 'available',
        wearParts: [],
        dailyUsage: 0,
        createTime: db.serverDate(),
        updateTime: db.serverDate(),
        _openid: wxContext.OPENID,
      }
    })

    return { code: 0, message: 'success', data: result._id }
  } catch (err) {
    console.error('[createItem] error:', err)
    return { code: -1, message: err.message || '服务异常', data: null }
  }
}
