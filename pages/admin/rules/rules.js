const db = require('../../../utils/db.js')

const CONDITION_LABELS = {
  stores: '累计打卡门店数',
  checkins: '累计打卡次数',
  streak: '连续打卡天数'
}

Page({
  data: {
    activeTab: 'checkin',
    rules: null,
    equipment: []
  },
  onShow() {
    this.setData({ rules: db.getRules(), equipment: db.getEquipment() })
  },
  onTab(e) {
    this.setData({ activeTab: e.currentTarget.dataset.tab })
  },
  onCheckinInput(e) {
    const field = e.currentTarget.dataset.field
    const rules = this.data.rules
    rules.checkin[field] = Number(e.detail.value) || 0
    this.setData({ rules: rules })
  },
  onCheckinSwitch(e) {
    const field = e.currentTarget.dataset.field
    const rules = this.data.rules
    rules.checkin[field] = e.detail.value
    this.setData({ rules: rules })
  },
  onPointInput(e) {
    const field = e.currentTarget.dataset.field
    const rules = this.data.rules
    rules.points[field] = Number(e.detail.value) || 0
    this.setData({ rules: rules })
  },
  onEditEquipment(e) {
    const id = e.currentTarget.dataset.id
    const list = this.data.equipment
    const item = list.find(x => x.id === id)
    if (!item) return
    wx.showModal({
      title: '编辑「' + item.name + '」解锁条件',
      editable: true,
      content: String(item.unlockCondition.value),
      success: (res) => {
        if (!res.confirm) return
        const val = Number(res.content)
        if (!val || val < 1) {
          wx.showToast({ title: '请输入大于 0 的数字', icon: 'none' })
          return
        }
        const c = item.unlockCondition
        c.value = val
        const label = CONDITION_LABELS[c.type] || '条件'
        c.text = label + ' ≥ ' + val
        this.setData({ equipment: list })
        wx.showToast({ title: '已修改，点保存生效', icon: 'none' })
      }
    })
  },
  onSave() {
    db.saveRules(this.data.rules)
    db.saveEquipment(this.data.equipment)
    wx.showToast({ title: '规则已同步', icon: 'success' })
  },
  onExport() {
    wx.setClipboardData({
      data: db.exportData(),
      success: () => {
        wx.showModal({
          title: '已复制全部数据 JSON',
          content: '粘贴到仓库 data/ 对应 JSON 文件并提交，即可同步到 GitHub。',
          showCancel: false
        })
      }
    })
  }
})
