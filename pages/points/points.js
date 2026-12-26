const db = require('../../utils/db.js')

Page({
  data: { user: {}, rules: {}, records: [] },
  onShow() {
    this.setData({
      user: db.getUser(),
      rules: db.getRules(),
      records: db.getPointsRecords()
    })
  }
})
