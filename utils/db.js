/* 咖啡工位 · GitHub 版本化数据层
 * data/*.json 是仓库内的规范数据源（用户、咖啡馆资料、规则、装备、打卡与积分流水）。
 * 运行时修改写入本地 storage 实现即时同步，并可通过 exportData() 导出为 JSON 提交回 GitHub。
 */
const bundledStores = require('../data/stores.json')
const bundledUsers = require('../data/users.json')
const bundledEquipment = require('../data/equipment.json')
const bundledRules = require('../data/rules.json')
const bundledTasks = require('../data/tasks.json')
const bundledCheckins = require('../data/checkins.json')
const bundledPoints = require('../data/points.json')
const geo = require('./geo.js')

const STORAGE_KEY = 'coffee_workstation_state_v1'

function clone(v) {
  return JSON.parse(JSON.stringify(v))
}

function bundledState() {
  return {
    stores: clone(bundledStores),
    user: clone(bundledUsers),
    equipment: clone(bundledEquipment),
    rules: clone(bundledRules),
    tasks: clone(bundledTasks),
    checkins: clone(bundledCheckins),
    points: clone(bundledPoints)
  }
}

function getState() {
  try {
    const raw = wx.getStorageSync(STORAGE_KEY)
    if (raw && raw.stores && raw.user) return raw
  } catch (e) {}
  const state = bundledState()
  saveState(state)
  return state
}

function saveState(state) {
  try {
    wx.setStorageSync(STORAGE_KEY, state)
  } catch (e) {}
}

function init() {
  getState()
}

function resetDemo() {
  const state = bundledState()
  saveState(state)
  return state
}

function getStores() {
  return getState().stores
}

function getStoreById(id) {
  return getStores().find(s => s.id === id) || null
}

function updateStore(id, patch) {
  const state = getState()
  const store = state.stores.find(s => s.id === id)
  if (!store) return null
  Object.assign(store, patch, { updatedAt: '刚刚' })
  saveState(state)
  return store
}

function getRules() {
  return getState().rules
}

function saveRules(rules) {
  const state = getState()
  state.rules = rules
  state.rules.updatedAt = '刚刚'
  saveState(state)
  return state.rules
}

function getEquipment() {
  return getState().equipment
}

function saveEquipment(equipment) {
  const state = getState()
  state.equipment = equipment
  saveState(state)
  return state.equipment
}

function getUser() {
  return getState().user
}

function getPointsRecords() {
  return getState().points
}

function getCheckins() {
  return getState().checkins
}

function evaluateEquipment(state) {
  const user = state.user
  const newly = []
  state.equipment.forEach(item => {
    if (user.ownedEquipment.indexOf(item.id) !== -1) return
    const c = item.unlockCondition
    let ok = false
    if (c.type === 'stores') ok = user.unlockedStores.length >= c.value
    else if (c.type === 'checkins') ok = state.checkins.length >= c.value
    else if (c.type === 'streak') ok = user.consecutiveDays >= c.value
    if (ok) {
      user.ownedEquipment.push(item.id)
      if (item.type === 'equip' && user.equippedItems.indexOf(item.id) === -1) {
        user.equippedItems.push(item.id)
      }
      if (item.type === 'background') user.activeBackground = item.id
      newly.push(item.name)
    }
  })
  return newly
}

function checkIn(storeId, distance, simulate) {
  const state = getState()
  const store = state.stores.find(s => s.id === storeId)
  const user = state.user
  const rules = state.rules
  if (!store) return { ok: false, message: '门店不存在' }
  if (store.status !== 'open') return { ok: false, message: '该门店暂停合作，暂不可打卡' }

  const radius = rules.checkin.geofenceRadius
  if (!simulate && (distance === null || distance === undefined || distance > radius)) {
    return {
      ok: false,
      message: '还未进入门店地理围栏（需在 ' + radius + ' 米内）',
      distance: distance
    }
  }

  const today = geo.todayStr()
  const todayCheckins = state.checkins.filter(c =>
    c.storeId === storeId && c.checkinTime.indexOf(today) === 0 && c.status === 'success'
  )
  if (todayCheckins.length >= rules.checkin.dailyLimitPerStore) {
    return { ok: false, message: '今天已在这家门店打过卡啦，明天再来吧' }
  }

  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const yStr = yesterday.getFullYear() + '-' +
    String(yesterday.getMonth() + 1).padStart(2, '0') + '-' +
    String(yesterday.getDate()).padStart(2, '0')
  if (user.lastCheckinDate === today) {
    // 同日其他门店打卡不重复累加连续天数
  } else if (user.lastCheckinDate === yStr) {
    user.consecutiveDays = (user.consecutiveDays || 0) + 1
  } else {
    user.consecutiveDays = 1
  }

  const isNewStore = user.unlockedStores.indexOf(storeId) === -1
  let pointsEarned = rules.points.checkin
  if (isNewStore) {
    pointsEarned += rules.points.newStore
    user.unlockedStores.push(storeId)
  }
  const streakBonus = (user.consecutiveDays > 0 && user.consecutiveDays % 3 === 0)
    ? rules.points.streak3 : 0
  pointsEarned += streakBonus

  user.lastCheckinDate = today
  user.pointsBalance += pointsEarned
  user.totalEarned += pointsEarned
  user.stampCount = (user.stampCount || 0) + 1
  user.currentStoreId = storeId
  user.taskProgress.task_checkin = 1
  user.taskProgress.task_stores = Math.min(3, user.unlockedStores.length)

  store.todayCheckins = (store.todayCheckins || 0) + 1
  store.updatedAt = '刚刚'

  const checkinId = 'chk_' + Date.now()
  const checkinTime = geo.nowStr()
  state.checkins.unshift({
    checkinId: checkinId,
    userId: user.userId,
    storeId: storeId,
    storeName: store.name,
    checkinTime: checkinTime,
    checkinType: 'geofence_manual',
    distance: distance || 0,
    pointsEarned: pointsEarned,
    status: 'success'
  })

  state.points.unshift({
    id: 'pt_' + Date.now(),
    time: geo.shortNowStr(),
    source: '到店手动打卡',
    change: pointsEarned,
    balance: user.pointsBalance,
    remark: store.name + (isNewStore ? ' · 首次解锁' : '')
  })

  const newEquipment = evaluateEquipment(state)
  saveState(state)

  return {
    ok: true,
    checkinId: checkinId,
    storeId: storeId,
    storeName: store.name,
    workspaceName: store.workspaceName,
    pointsEarned: pointsEarned,
    isNewStore: isNewStore,
    streakBonus: streakBonus,
    continuousDays: user.consecutiveDays,
    stampCount: user.stampCount,
    unlockedStoreCount: user.unlockedStores.length,
    totalStoreCount: state.stores.length,
    newEquipment: newEquipment,
    tasks: state.tasks.map(t => ({
      taskId: t.id,
      title: t.title,
      progress: user.taskProgress[t.id] || 0,
      target: t.target,
      rewardPoints: t.rewardPoints,
      status: (user.taskProgress[t.id] || 0) >= t.target ? 'done' : 'ongoing'
    }))
  }
}

function completeTask(taskId) {
  const state = getState()
  const user = state.user
  const task = state.tasks.find(t => t.id === taskId)
  if (!task) return { ok: false, message: '任务不存在' }
  if ((user.taskProgress[taskId] || 0) >= task.target) {
    return { ok: false, message: '这个任务今天已经完成啦' }
  }
  user.taskProgress[taskId] = task.target
  user.pointsBalance += task.rewardPoints
  user.totalEarned += task.rewardPoints
  state.points.unshift({
    id: 'pt_' + Date.now(),
    time: geo.shortNowStr(),
    source: '完成' + task.title,
    change: task.rewardPoints,
    balance: user.pointsBalance,
    remark: '今日任务'
  })
  const newEquipment = evaluateEquipment(state)
  saveState(state)
  return { ok: true, pointsEarned: task.rewardPoints, newEquipment: newEquipment }
}

function saveWorkspace(equippedItems, activeBackground) {
  const state = getState()
  state.user.equippedItems = equippedItems.slice()
  state.user.activeBackground = activeBackground
  saveState(state)
  return state.user
}

function exportData() {
  return JSON.stringify(getState(), null, 2)
}

module.exports = {
  init: init,
  resetDemo: resetDemo,
  getState: getState,
  getStores: getStores,
  getStoreById: getStoreById,
  updateStore: updateStore,
  getRules: getRules,
  saveRules: saveRules,
  getEquipment: getEquipment,
  saveEquipment: saveEquipment,
  getUser: getUser,
  getPointsRecords: getPointsRecords,
  getCheckins: getCheckins,
  checkIn: checkIn,
  completeTask: completeTask,
  saveWorkspace: saveWorkspace,
  exportData: exportData
}
