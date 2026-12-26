const db = require('./utils/db.js')

App({
  globalData: {
    scheme: 'g',
    ready: false
  },
  onLaunch() {
    db.init()
    this.globalData.ready = true
  }
})
