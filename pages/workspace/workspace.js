const db = require('../../utils/db.js')

const DESK_POS = {
  equip_lamp: { x: 20, y: 168 },
  equip_keyboard: { x: 140, y: 178 },
  equip_cat: { x: 260, y: 168 },
  equip_plant: { x: 92, y: 170 },
  equip_headphones: { x: 220, y: 170 }
}

Page({
  data: {
    user: {},
    totalStores: 0,
    activeTab: 'equip',
    items: [],
    equippedItems: [],
    activeBackgroundAsset: '/assets/equip-window.svg',
    backgroundGradient: 'linear-gradient(180deg,#D5F4E9,#DCEEFF)',
    deskItems: [],
    workspaceName: '靠窗的落地灯位'
  },
  onShow() {
    this.refresh()
  },
  refresh() {
    const user = db.getUser()
    const all = db.getEquipment()
    const stores = db.getStores()
    const store = db.getStoreById(user.currentStoreId) || stores[0]
    const items = all
      .filter(e => e.type === this.data.activeTab)
      .map(e => ({
        id: e.id,
        name: e.name,
        type: e.type,
        asset: e.asset,
        unlockCondition: e.unlockCondition,
        owned: user.ownedEquipment.indexOf(e.id) !== -1,
        equipped: user.equippedItems.indexOf(e.id) !== -1
      }))
    const bgItem = all.find(e => e.id === user.activeBackground)
    const deskItems = user.equippedItems
      .map(id => all.find(e => e.id === id))
      .filter(Boolean)
      .map((e, idx) => {
        const pos = DESK_POS[e.id] || { x: 60 + idx * 68, y: 175 }
        return { id: e.id, asset: e.asset, x: pos.x, y: pos.y }
      })
    this.setData({
      user: user,
      totalStores: stores.length,
      items: items,
      equippedItems: user.equippedItems.slice(),
      activeBackgroundAsset: bgItem ? bgItem.asset : '/assets/equip-window.svg',
      backgroundGradient: user.activeBackground === 'bg_skyline'
        ? 'linear-gradient(180deg,#E4E5FF,#DCEEFF)'
        : 'linear-gradient(180deg,#D2F4E8,#DCEEFF)',
      deskItems: deskItems,
      workspaceName: store ? store.workspaceName : '我的移动工位'
    })
  },
  onTab(e) {
    this.setData({ activeTab: e.currentTarget.dataset.tab }, this.refresh)
  },
  onTapItem(e) {
    const id = e.currentTarget.dataset.id
    const item = this.data.items.find(i => i.id === id)
    if (!item) return
    if (!item.owned) {
      wx.showToast({ title: '解锁条件：' + item.unlockCondition.text, icon: 'none', duration: 2000 })
      return
    }
    const user = db.getUser()
    if (item.type === 'background') {
      user.activeBackground = id
      db.saveWorkspace(user.equippedItems, id)
      wx.showToast({ title: '已切换背景', icon: 'none' })
      this.refresh()
      return
    }
    if (item.type === 'badge') {
      wx.showToast({ title: '徽章已收集', icon: 'none' })
      return
    }
    const list = user.equippedItems.slice()
    const idx = list.indexOf(id)
    if (idx === -1) list.push(id)
    else list.splice(idx, 1)
    db.saveWorkspace(list, user.activeBackground)
    this.refresh()
  },
  onSave() {
    const user = db.getUser()
    db.saveWorkspace(user.equippedItems, user.activeBackground)
    wx.showToast({ title: '工位布置已保存', icon: 'success' })
  }
})
