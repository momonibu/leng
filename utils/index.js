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

export const cropTypes = [
  { id: 1, name: '胡萝卜', icon: '🥕', growTime: 30000, yield: 10, exp: 5 },
  { id: 2, name: '西红柿', icon: '🍅', growTime: 60000, yield: 8, exp: 10 },
  { id: 3, name: '玉米', icon: '🌽', growTime: 90000, yield: 15, exp: 15 },
  { id: 4, name: '草莓', icon: '🍓', growTime: 120000, yield: 6, exp: 20 },
  { id: 5, name: '西瓜', icon: '🍉', growTime: 180000, yield: 4, exp: 30 }
]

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

export const getDefaultUserData = () => ({
  zhNongZhi: 0,
  frozenZhNongZhi: 0,
  frozenDetails: [],
  gold: 0,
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
  const data = uni.getStorageSync('userData')
  return data || getDefaultUserData()
}

export const saveUserData = (data) => {
  uni.setStorageSync('userData', data)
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
  
  userData.frozenZhNongZhi += amount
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
  
  userData.frozenDetails = userData.frozenDetails.filter(item => {
    if (item.expiresAt <= now && item.status === 'frozen') {
      unlockedAmount += item.amount
      return false
    }
    return true
  })
  
  if (unlockedAmount > 0) {
    userData.frozenZhNongZhi -= unlockedAmount
    userData.zhNongZhi += unlockedAmount
    saveUserData(userData)
  }
  
  return unlockedAmount
}

export const canWatchAd = () => {
  const userData = getUserData()
  const now = Date.now()
  const today = new Date(now).toDateString()
  const lastAdDate = uni.getStorageSync('lastAdDate')
  const todayCount = lastAdDate === today ? userData.todayAdCount : 0
  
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
  
  userData.todayAdCount++
  userData.adCount++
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