const db = require('../../utils/db.js')

Page({
  data: { user: {} },
  onShow() {
    this.setData({ user: db.getUser() })
  },
  goPoints() { wx.navigateTo({ url: '/pages/points/points' }) },
  goMap() { wx.switchTab({ url: '/pages/map/map' }) },
  goWorkspace() { wx.switchTab({ url: '/pages/workspace/workspace' }) },
  goHome() { wx.switchTab({ url: '/pages/index/index' }) },
  goAdminStores() { wx.navigateTo({ url: '/pages/admin/stores/stores' }) },
  goAdminRules() { wx.navigateTo({ url: '/pages/admin/rules/rules' }) },
  onFeedback() { wx.showToast({ title: '客服反馈入口（后续接入）', icon: 'none' }) },
  onAgreement() { wx.showToast({ title: '协议与隐私政策（后续接入）', icon: 'none' }) },
  onLogout() { wx.showModal({ title: '账号注销', content: '账号注销与数据删除流程将在正式上线前接入。', showCancel: false }) }
})
