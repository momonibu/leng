export const formatNumber = (num) => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  }
  return num.toString()
}

export const formatDate = (timestamp) => {
  const date = new Date(timestamp)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export const getZhNongZhiRate = () => {
  return 120
}

export const zhNongZhiToRMB = (zhNongZhi) => {
  return (zhNongZhi / getZhNongZhiRate()).toFixed(2)
}

export const RMBToZhNongZhi = (rmb) => {
  return Math.floor(rmb * getZhNongZhiRate())
}

export const getRandomInt = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export const debounce = (fn, delay = 300) => {
  let timer = null
  return function (...args) {
    clearTimeout(timer)
    timer = setTimeout(() => {
      fn.apply(this, args)
    }, delay)
  }
}

export const throttle = (fn, delay = 300) => {
  let lastTime = 0
  return function (...args) {
    const now = Date.now()
    if (now - lastTime >= delay) {
      lastTime = now
      fn.apply(this, args)
    }
  }
}

// 作物生长阶段
export const GROW_STAGES = ['🌰', '🌱', '🌿', '🌳', '🌾']

// QQ 农场风格作物数据
export const cropTypes = [
  { id: 1, name: '白萝卜', icon: '🥕', seedIcon: '🌰', growStages: ['🌰', '🌱', '🌿', '🌳', '🥕'], growTime: 30000, yield: 15, exp: 5, unlockLevel: 1, color: '#fff3e0' },
  { id: 2, name: '胡萝卜', icon: '🥕', seedIcon: '🌰', growStages: ['🌰', '🌱', '🌿', '🌳', '🥕'], growTime: 45000, yield: 18, exp: 8, unlockLevel: 1, color: '#ffe0b2' },
  { id: 3, name: '玉米', icon: '🌽', seedIcon: '🌰', growStages: ['🌰', '🌱', '🌿', '🌳', '🌽'], growTime: 60000, yield: 22, exp: 12, unlockLevel: 2, color: '#fff9c4' },
  { id: 4, name: '土豆', icon: '🥔', seedIcon: '🌰', growStages: ['🌰', '🌱', '🌿', '🌳', '🥔'], growTime: 75000, yield: 25, exp: 15, unlockLevel: 2, color: '#efebe9' },
  { id: 5, name: '茄子', icon: '🍆', seedIcon: '🌰', growStages: ['🌰', '🌱', '🌿', '🌳', '🍆'], growTime: 90000, yield: 20, exp: 18, unlockLevel: 3, color: '#ede7f6' },
  { id: 6, name: '番茄', icon: '🍅', seedIcon: '🌰', growStages: ['🌰', '🌱', '🌿', '🌳', '🍅'], growTime: 105000, yield: 28, exp: 22, unlockLevel: 3, color: '#fce4ec' },
  { id: 7, name: '豌豆', icon: '🫛', seedIcon: '🌰', growStages: ['🌰', '🌱', '🌿', '🌳', '🫛'], growTime: 120000, yield: 30, exp: 25, unlockLevel: 4, color: '#e8f5e9' },
  { id: 8, name: '辣椒', icon: '🌶️', seedIcon: '🌰', growStages: ['🌰', '🌱', '🌿', '🌳', '🌶️'], growTime: 135000, yield: 24, exp: 28, unlockLevel: 4, color: '#fbe9e7' },
  { id: 9, name: '南瓜', icon: '🎃', seedIcon: '🌰', growStages: ['🌰', '🌱', '🌿', '🌳', '🎃'], growTime: 150000, yield: 16, exp: 32, unlockLevel: 5, color: '#fff3e0' },
  { id: 10, name: '草莓', icon: '🍓', seedIcon: '🌰', growStages: ['🌰', '🌱', '🌿', '🌳', '🍓'], growTime: 180000, yield: 20, exp: 38, unlockLevel: 5, color: '#fce4ec' },
  { id: 11, name: '西瓜', icon: '🍉', seedIcon: '🌰', growStages: ['🌰', '🌱', '🌿', '🌳', '🍉'], growTime: 210000, yield: 14, exp: 45, unlockLevel: 6, color: '#e8f5e9' },
  { id: 12, name: '葡萄', icon: '🍇', seedIcon: '🌰', growStages: ['🌰', '🌱', '🌿', '🌳', '🍇'], growTime: 240000, yield: 18, exp: 50, unlockLevel: 6, color: '#ede7f6' },
  { id: 13, name: '水稻', icon: '🌾', seedIcon: '🌰', growStages: ['🌰', '🌱', '🌿', '🌳', '🌾'], growTime: 270000, yield: 35, exp: 55, unlockLevel: 7, color: '#fff9c4' },
  { id: 14, name: '向日葵', icon: '🌻', seedIcon: '🌰', growStages: ['🌰', '🌱', '🌿', '🌳', '🌻'], growTime: 300000, yield: 12, exp: 60, unlockLevel: 7, color: '#fff8e1' },
]

export const getCropById = (id) => cropTypes.find(c => c.id === id)

export const getCropStage = (crop, progress) => {
  if (progress >= 100) return 4
  if (progress >= 75) return 3
  if (progress >= 50) return 2
  if (progress >= 25) return 1
  return 0
}

export const getCropStageIcon = (crop, progress) => {
  const stage = getCropStage(crop, progress)
  return crop.growStages ? crop.growStages[stage] : GROW_STAGES[stage]
}

export const fishTypes = [
  { id: 1, name: '小鱼', icon: '🐟', weight: 1, value: 10 },
  { id: 2, name: '鲤鱼', icon: '🐠', weight: 2, value: 25 },
  { id: 3, name: '金鱼', icon: '🐡', weight: 0.5, value: 50 },
  { id: 4, name: '鲨鱼', icon: '🦈', weight: 10, value: 100 }
]

export const mineTypes = [
  { id: 1, name: '石头', icon: '🪨', value: 1 },
  { id: 2, name: '铜矿石', icon: '🟤', value: 10 },
  { id: 3, name: '铁矿石', icon: '⬜', value: 20 },
  { id: 4, name: '金矿石', icon: '🟡', value: 100 }
]

export const animalTypes = [
  { id: 1, name: '小鸡', icon: '🐤', produceTime: 60000, produce: '🥚', produceCount: 1 },
  { id: 2, name: '奶牛', icon: '🐄', produceTime: 180000, produce: '🥛', produceCount: 2 },
  { id: 3, name: '兔子', icon: '🐰', produceTime: 90000, produce: '🐇', produceCount: 1 }
]

export const taskTypes = [
  { id: 'daily', name: '日常任务', icon: '📅', color: '#3f6839' },
  { id: 'growth', name: '成长任务', icon: '🌱', color: '#5a8a5a' },
  { id: 'event', name: '活动任务', icon: '🎁', color: '#7d562d' }
]

export const adPlatforms = [
  { id: 'youliang', name: '腾讯优量汇', freezeDays: 7, ecpm: 15 },
  { id: 'chuanshan', name: '穿山甲', freezeDays: 14, ecpm: 12 }
]

export const payTypes = [
  { id: 'electric', name: '电费', icon: '⚡', minAmount: 10 },
  { id: 'water', name: '水费', icon: '💧', minAmount: 10 },
  { id: 'gas', name: '燃气费', icon: '🔥', minAmount: 20 },
  { id: 'phone', name: '手机话费', icon: '📞', minAmount: 10 },
  { id: 'property', name: '物业费', icon: '🏠', minAmount: 50 }
]

export const normalizeInventoryItem = (item = {}) => {
  const seedId = item.seedId || item.cropId || item.id || Date.now()
  const name = item.name || item.type || '未知道具'
  const count = Number(item.count ?? item.amount ?? 0) || 0

  return {
    id: seedId,
    seedId,
    name,
    type: name,
    icon: item.icon || '📦',
    count,
    amount: count,
    source: item.source || 'farm'
  }
}

export const normalizeInventory = (items = []) => {
  const merged = new Map()

  ;(Array.isArray(items) ? items : []).forEach(rawItem => {
    const item = normalizeInventoryItem(rawItem)
    if (item.count <= 0) return

    const key = `${item.seedId}-${item.name}`
    if (merged.has(key)) {
      const current = merged.get(key)
      current.count += item.count
      current.amount = current.count
      merged.set(key, current)
      return
    }

    merged.set(key, { ...item })
  })

  return Array.from(merged.values())
}

export const addInventoryItem = (userData, item, count = 1) => {
  const inventory = normalizeInventory(userData.inventory)
  const normalized = normalizeInventoryItem({
    ...item,
    count
  })

  const target = inventory.find(entry => (
    (normalized.seedId && entry.seedId === normalized.seedId) ||
    entry.name === normalized.name
  ))

  if (target) {
    target.count += normalized.count
    target.amount = target.count
  } else {
    inventory.push(normalized)
  }

  userData.inventory = normalizeInventory(inventory)
  return userData.inventory
}

export const getDefaultUserData = () => ({
  zhNongZhi: 0,
  frozenZhNongZhi: 0,
  frozenDetails: [],
  gold: 300,
  diamond: 100,
  level: 1,
  exp: 0,
  inventory: [],
  farmLand: [],
  animals: [],
  harvestCount: 0,
  adCount: 0,
  todayAdCount: 0,
  inviteCount: 0,
  totalInviteReward: 0
})

export const getUserData = () => {
  try {
    const data = uni.getStorageSync('userData')
    if (!data) return getDefaultUserData()

    return {
      ...getDefaultUserData(),
      ...data,
      inventory: normalizeInventory(data.inventory),
      frozenDetails: Array.isArray(data.frozenDetails) ? data.frozenDetails : [],
      farmLand: Array.isArray(data.farmLand) ? data.farmLand : [],
      animals: Array.isArray(data.animals) ? data.animals : []
    }
  } catch (e) {
    return getDefaultUserData()
  }
}

export const saveUserData = (data) => {
  try {
    uni.setStorageSync('userData', {
      ...getDefaultUserData(),
      ...data,
      inventory: normalizeInventory(data.inventory)
    })
  } catch (e) {
    // 存储满时的降级处理
  }
}

export const addZhNongZhi = (amount, source = 'farm', platform = '') => {
  const userData = getUserData()
  const now = Date.now()
  let freezeDays = 1

  if (source === 'task') {
    const platformInfo = adPlatforms.find(p => p.id === platform)
    freezeDays = platformInfo ? platformInfo.freezeDays : 7
  }

  const expiresAt = now + freezeDays * 24 * 60 * 60 * 1000

  userData.frozenZhNongZhi = (userData.frozenZhNongZhi || 0) + amount
  if (!userData.frozenDetails) userData.frozenDetails = []
  userData.frozenDetails.push({
    amount,
    source,
    platform,
    createdAt: now,
    expiresAt,
    status: 'frozen'
  })

  saveUserData(userData)
}

export const unlockZhNongZhi = () => {
  const userData = getUserData()
  const now = Date.now()
  let unlockedAmount = 0

  if (!userData.frozenDetails) {
    userData.frozenDetails = []
    return 0
  }

  userData.frozenDetails = userData.frozenDetails.filter(item => {
    if (item.expiresAt <= now && item.status === 'frozen') {
      unlockedAmount += item.amount || 0
      return false
    }
    return true
  })

  if (unlockedAmount > 0) {
    userData.frozenZhNongZhi = Math.max(0, (userData.frozenZhNongZhi || 0) - unlockedAmount)
    userData.zhNongZhi = (userData.zhNongZhi || 0) + unlockedAmount
    saveUserData(userData)
  }

  return unlockedAmount
}

export const canWatchAd = () => {
  const userData = getUserData()
  const now = Date.now()
  const today = new Date(now).toDateString()
  const lastAdDate = uni.getStorageSync('lastAdDate')
  const todayCount = lastAdDate === today ? (userData.todayAdCount || 0) : 0

  if (todayCount >= 200) return { can: false, reason: '今日广告已达上限' }

  const lastAdTime = uni.getStorageSync('lastAdTime') || 0
  if (now - lastAdTime < 20000) return { can: false, reason: '请稍后再试' }

  return { can: true, reason: '' }
}

export const recordAdWatch = () => {
  const userData = getUserData()
  const now = Date.now()
  const today = new Date(now).toDateString()
  const lastAdDate = uni.getStorageSync('lastAdDate')

  if (lastAdDate !== today) {
    userData.todayAdCount = 0
  }

  userData.todayAdCount = (userData.todayAdCount || 0) + 1
  userData.adCount = (userData.adCount || 0) + 1
  uni.setStorageSync('lastAdDate', today)
  uni.setStorageSync('lastAdTime', now)
  saveUserData(userData)
}

export const getTaskList = () => [
  { id: 1, type: 'daily', title: '观看1条广告', desc: '完成广告观看任务', reward: 1, completed: false },
  { id: 2, type: 'daily', title: '观看5条广告', desc: '连续观看5条广告', reward: 5, completed: false },
  { id: 3, type: 'daily', title: '收获1次作物', desc: '在农场收获成熟作物', reward: 3, completed: false },
  { id: 4, type: 'daily', title: '邀请好友', desc: '成功邀请1位好友', reward: 10, completed: false },
  { id: 5, type: 'growth', title: '等级提升', desc: '提升到5级', reward: 50, completed: false },
  { id: 6, type: 'growth', title: '累计观看', desc: '累计观看100条广告', reward: 30, completed: false },
  { id: 7, type: 'event', title: '新手礼包', desc: '完成首次登录', reward: 100, completed: true },
  { id: 8, type: 'event', title: '连续签到', desc: '连续签到7天', reward: 70, completed: false }
]
