Page({
  data: {
    result: null,
    doneTasks: 0,
    progressPercent: 0
  },
  onLoad() {
    const res = getApp().globalData.lastCheckin
    if (!res) {
      wx.redirectTo({ url: '/pages/index/index' })
      return
    }
    const doneTasks = res.tasks.filter(t => t.status === 'done').length
    this.setData({
      result: res,
      doneTasks: doneTasks,
      progressPercent: Math.round(doneTasks / res.tasks.length * 100)
    })
  },
  goWorkspace() { wx.switchTab({ url: '/pages/workspace/workspace' }) },
  goPoints() { wx.navigateTo({ url: '/pages/points/points' }) }
})
