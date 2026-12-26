const db = require('../../../utils/db.js')

Page({
  data: {
    keyword: '',
    stores: [],
    openCount: 0,
    pausedCount: 0,
    todayTotal: 0,
    activity: []
  },
  onShow() {
    this.refresh()
  },
  refresh() {
    const kw = (this.data.keyword || '').trim()
    const all = db.getStores()
    const list = all
      .filter(s => !kw || (s.name + s.district + s.address).indexOf(kw) !== -1)
      .map(s => Object.assign({}, s, { tagText: s.tags.join(' · ') }))
    const open = all.filter(s => s.status === 'open')
    this.setData({
      stores: list,
      openCount: open.length,
      pausedCount: all.length - open.length,
      todayTotal: all.reduce((sum, s) => sum + (s.todayCheckins || 0), 0),
      activity: all.slice().sort((a, b) => (a.updatedAt === '刚刚' ? -1 : 1))
        .slice(0, 3).map(s => s.name + ' 更新于「' + s.updatedAt + '」')
    })
  },
  onSearch(e) {
    this.setData({ keyword: e.detail.value }, this.refresh)
  },
  onToggle(e) {
    const id = e.currentTarget.dataset.id
    const status = e.detail.value ? 'open' : 'paused'
    db.updateStore(id, { status: status })
    wx.showToast({ title: status === 'open' ? '已营业，用户端已更新' : '已暂停合作', icon: 'none' })
    this.refresh()
  },
  onEditTags(e) {
    const d = e.currentTarget.dataset
    wx.showModal({
      title: '编辑「' + d.name + '」标签',
      editable: true,
      placeholderText: '用逗号分隔，如：安静办公,有插座,有 WiFi',
      content: d.tags.join(','),
      success: (res) => {
        if (!res.confirm) return
        const tags = (res.content || '').split(/[,，]/).map(t => t.trim()).filter(Boolean)
        db.updateStore(d.id, { tags: tags })
        wx.showToast({ title: '标签已更新', icon: 'none' })
        this.refresh()
      }
    })
  },
  onEditWorkspace(e) {
    const d = e.currentTarget.dataset
    wx.showModal({
      title: '编辑「' + d.name + '」工位名',
      editable: true,
      content: d.workspace,
      success: (res) => {
        if (!res.confirm || !res.content) return
        db.updateStore(d.id, { workspaceName: res.content.trim() })
        wx.showToast({ title: '工位名已更新', icon: 'none' })
        this.refresh()
      }
    })
  },
  onExport() {
    wx.setClipboardData({
      data: db.exportData(),
      success: () => {
        wx.showModal({
          title: '已复制全部数据 JSON',
          content: '请将内容粘贴到仓库 data/ 对应 JSON 文件后提交，即可同步到 GitHub。',
          showCancel: false
        })
      }
    })
  },
  onReset() {
    wx.showModal({
      title: '重置演示数据',
      content: '将恢复仓库 data/ 中的初始数据，当前本机修改会丢失。',
      success: (res) => {
        if (res.confirm) {
          db.resetDemo()
          wx.showToast({ title: '已重置', icon: 'none' })
          this.refresh()
        }
      }
    })
  }
})
