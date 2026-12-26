const db = require('../../utils/db.js')
const geo = require('../../utils/geo.js')

Page({
  data: {
    store: null,
    radius: 200,
    dailyLimit: 1,
    geoText: '点击「我到店啦」获取定位',
    inRange: false,
    distance: null
  },
  onLoad(options) {
    const rules = db.getRules()
    this.setData({
      radius: rules.checkin.geofenceRadius,
      dailyLimit: rules.checkin.dailyLimitPerStore
    })
    this.loadStore(options.id)
  },
  loadStore(id) {
    const store = db.getStoreById(id)
    if (!store) {
      wx.showToast({ title: '门店不存在', icon: 'none' })
      return
    }
    this.setData({ store: store })
  },
  locateAndCheckin(simulate) {
    const store = this.data.store
    if (!store || store.status !== 'open') return
    if (simulate) {
      this.doCheckin(38, true)
      return
    }
    wx.getLocation({
      type: 'gcj02',
      success: (res) => {
        const distance = geo.distanceMeters(
          res.latitude, res.longitude, store.latitude, store.longitude
        )
        this.setData({
          distance: distance,
          inRange: distance <= this.data.radius,
          geoText: '距门店 ' + geo.formatDistance(distance)
        })
        this.doCheckin(distance, false)
      },
      fail: () => {
        this.setData({ geoText: '未获取定位权限，可使用演示模式' })
        wx.showModal({
          title: '需要定位权限',
          content: '请在微信设置中允许获取位置信息，或使用演示模式体验打卡流程。',
          confirmText: '演示打卡',
          cancelText: '知道了',
          success: (r) => { if (r.confirm) this.doCheckin(38, true) }
        })
      }
    })
  },
  doCheckin(distance, simulate) {
    const res = db.checkIn(this.data.store.id, distance, simulate)
    if (!res.ok) {
      wx.showToast({ title: res.message, icon: 'none', duration: 2200 })
      return
    }
    getApp().globalData.lastCheckin = res
    wx.redirectTo({ url: '/pages/checkin-success/checkin-success' })
  },
  onCheckin() { this.locateAndCheckin(false) },
  onSimulateCheckin() { this.locateAndCheckin(true) }
})
