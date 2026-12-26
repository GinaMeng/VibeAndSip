const db = require('../../utils/db.js')
const geo = require('../../utils/geo.js')

const FILTERS = ['安静办公', '有插座', '有 WiFi', '适合半天办公', '可打卡']
const PIN_POS = [
  { x: 120, y: 70 }, { x: 300, y: 176 }, { x: 70, y: 244 },
  { x: 240, y: 110 }, { x: 410, y: 210 }, { x: 180, y: 260 }
]

Page({
  data: {
    keyword: '',
    filters: FILTERS.map(name => ({ name: name, active: false })),
    stores: [],
    pins: []
  },
  onShow() {
    this.refresh()
  },
  refresh() {
    const user = db.getUser()
    const stores = db.getStores()
    const active = this.data.filters.filter(f => f.active).map(f => f.name)
    const kw = (this.data.keyword || '').trim()

    // 演示用参考位置：静安寺附近；真机可替换为 wx.getLocation 结果
    const refLat = 31.2240
    const refLng = 121.4450

    const list = stores
      .filter(s => {
        if (active.length && !active.every(t => s.tags.indexOf(t) !== -1)) return false
        if (kw && (s.name + s.district + s.address + s.workspaceName).indexOf(kw) === -1) return false
        return true
      })
      .map((s, idx) => {
        const distance = geo.distanceMeters(refLat, refLng, s.latitude, s.longitude)
        const unlocked = user.unlockedStores.indexOf(s.id) !== -1
        let statusText = '去打卡'
        let statusChipClass = ''
        if (s.status !== 'open') { statusText = '暂停合作'; statusChipClass = '' }
        else if (unlocked) { statusText = '已解锁'; statusChipClass = 'chip-green' }
        return Object.assign({}, s, {
          distance: distance,
          distanceText: geo.formatDistance(distance),
          tagText: s.tags.slice(0, 2).join(' · '),
          statusText: statusText,
          statusChipClass: statusChipClass
        })
      })

    const pins = list.slice(0, 6).map((s, idx) => ({
      id: s.id,
      shortName: s.name.split(' · ')[0],
      x: PIN_POS[idx % PIN_POS.length].x,
      y: PIN_POS[idx % PIN_POS.length].y,
      featured: idx === 0
    }))

    this.setData({ stores: list, pins: pins })
  },
  onSearch(e) {
    this.setData({ keyword: e.detail.value }, this.refresh)
  },
  onFilter(e) {
    const name = e.currentTarget.dataset.name
    const filters = this.data.filters.map(f => ({
      name: f.name,
      active: f.name === name ? !f.active : f.active
    }))
    this.setData({ filters: filters }, this.refresh)
  },
  openStore(e) {
    wx.navigateTo({ url: '/pages/store/store?id=' + e.currentTarget.dataset.id })
  }
})
