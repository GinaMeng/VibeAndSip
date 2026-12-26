module.exports = {
  "version": "1.0.0",
  "updatedAt": "刚刚",
  "checkin": {
    "mode": "geofence_manual",
    "geofenceRadius": 200,
    "dailyLimitPerStore": 1,
    "simulateEnabled": true,
    "maxPerMinute": 3
  },
  "points": {
    "checkin": 30,
    "newStore": 20,
    "streak3": 30,
    "quietWork": 20,
    "taskDefault": 20
  },
  "tasks": [
    {
      "id": "task_checkin",
      "title": "到店手动打卡",
      "target": 1,
      "rewardPoints": 30,
      "status": "ongoing"
    },
    {
      "id": "task_quiet",
      "title": "安静办公 2 小时",
      "target": 120,
      "rewardPoints": 20,
      "status": "ongoing"
    },
    {
      "id": "task_stores",
      "title": "打卡 3 家不同门店",
      "target": 3,
      "rewardPoints": 50,
      "status": "ongoing"
    }
  ],
  "notice": "积分仅用于平台内装备、背景与徽章解锁，不可提现、不可转让、不可交易。"
}
