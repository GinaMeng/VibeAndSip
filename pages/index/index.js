const db = require('../../utils/db.js')

Page({
  data: {
    user: {},
    currentStore: {},
    tasks: [],
    doneTaskCount: 0
  },
  onShow() {
    this.refresh()
  },
  refresh() {
    const user = db.getUser()
    const store = db.getStoreById(user.currentStoreId) || db.getStores()[0]
    const rules = db.getRules()
    const tasks = rules.tasks.map(t => ({
      taskId: t.id,
      title: t.title,
      target: t.target,
      rewardPoints: t.rewardPoints,
      progress: user.taskProgress[t.id] || 0
    }))
    this.setData({
      user: user,
      currentStore: store,
      tasks: tasks,
      doneTaskCount: tasks.filter(t => t.progress >= t.target).length
    })
  },
  goPoints() { wx.navigateTo({ url: '/pages/points/points' }) },
  goWorkspace() { wx.switchTab({ url: '/pages/workspace/workspace' }) },
  goMap() { wx.switchTab({ url: '/pages/map/map' }) },
  goCheckin() {
    wx.switchTab({ url: '/pages/map/map' })
  },
  onCompleteTask(e) {
    const res = db.completeTask(e.currentTarget.dataset.task)
    if (res.ok) {
      wx.showToast({ title: '+' + res.pointsEarned + ' 积分', icon: 'none' })
      this.refresh()
    }
  }
})
