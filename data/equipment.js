module.exports = [
  {
    "id": "equip_cat",
    "name": "奶盖猫摆件",
    "type": "equip",
    "asset": "/assets/equip-cat.svg",
    "unlockCondition": {
      "type": "stores",
      "value": 5,
      "text": "累计打卡 5 家门店"
    },
    "pointsPrice": 200,
    "status": "active",
    "description": "趴在咖啡杯边打盹的奶盖猫，工位治愈担当。"
  },
  {
    "id": "equip_lamp",
    "name": "复古小台灯",
    "type": "equip",
    "asset": "/assets/equip-lamp.svg",
    "unlockCondition": {
      "type": "checkins",
      "value": 1,
      "text": "首次打卡"
    },
    "pointsPrice": 100,
    "status": "active",
    "description": "暖黄灯光的薄荷绿灯罩，陪你安静办公。"
  },
  {
    "id": "equip_keyboard",
    "name": "机械键盘",
    "type": "equip",
    "asset": "/assets/equip-keyboard.svg",
    "unlockCondition": {
      "type": "checkins",
      "value": 3,
      "text": "打卡 3 次"
    },
    "pointsPrice": 150,
    "status": "active",
    "description": "彩色键帽，敲出一天的好心情。"
  },
  {
    "id": "equip_plant",
    "name": "绿植盆栽",
    "type": "equip",
    "asset": "/assets/equip-plant.svg",
    "unlockCondition": {
      "type": "streak",
      "value": 3,
      "text": "连续打卡 3 天"
    },
    "pointsPrice": 100,
    "status": "active",
    "description": "陶土盆里的小绿植，给桌面添一点生机。"
  },
  {
    "id": "equip_headphones",
    "name": "降噪耳机",
    "type": "equip",
    "asset": "/assets/equip-headphones.svg",
    "unlockCondition": {
      "type": "checkins",
      "value": 8,
      "text": "打卡 8 次"
    },
    "pointsPrice": 300,
    "status": "active",
    "description": "戴上它，把咖啡馆变成专注结界。"
  },
  {
    "id": "bg_window",
    "name": "落地窗背景",
    "type": "background",
    "asset": "/assets/equip-window.svg",
    "unlockCondition": {
      "type": "stores",
      "value": 5,
      "text": "解锁 5 家门店"
    },
    "pointsPrice": 300,
    "status": "active",
    "description": "阳光、蓝天与远山，仿佛坐在一整面落地窗前。"
  },
  {
    "id": "bg_skyline",
    "name": "城市天际线",
    "type": "background",
    "asset": "/assets/equip-skyline.svg",
    "unlockCondition": {
      "type": "stores",
      "value": 10,
      "text": "解锁 10 家门店"
    },
    "pointsPrice": 500,
    "status": "active",
    "description": "把整座城市的黄昏装进你的工位。"
  },
  {
    "id": "badge_stamp",
    "name": "咖啡印章",
    "type": "badge",
    "asset": "/assets/stamp.svg",
    "unlockCondition": {
      "type": "checkins",
      "value": 1,
      "text": "首次到店打卡"
    },
    "pointsPrice": 0,
    "status": "active",
    "description": "每一家到过的咖啡馆，都值得盖一枚印章。"
  }
]
