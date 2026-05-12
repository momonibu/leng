<template>
  <view class="mining-container">
    <view class="mining-header">
      <view class="back-btn" @click="goBack">
        <text>←</text>
      </view>
      <text class="header-title">⛏️ 挖矿</text>
      <view class="header-right">
        <text>🪙 {{ goldCount }}</text>
      </view>
    </view>

    <view class="mining-content">
      <view class="mine-section">
        <view class="mine" @touchstart="startMining" @touchend="endMining">
          <view class="mine-background">
            <view class="rock" v-for="i in 5" :key="i" :class="`rock-${i}`"></view>
          </view>
          <view class="pickaxe" :class="{ mining: isMining, hit: isHitting }">⛏️</view>
          <view class="ore-display" :class="{ show: showOre }">
            <text class="ore-icon">{{ currentOre?.icon }}</text>
            <text class="ore-name">{{ currentOre?.name }}</text>
          </view>
        </view>
        
        <view class="mining-tip">
          <text>{{ miningTip }}</text>
        </view>
      </view>

      <view class="dig-section">
        <text class="section-title">💎 本次挖掘</text>
        <view v-if="recentDigs.length > 0" class="dig-list">
          <view v-for="dig in recentDigs" :key="dig.id" class="dig-item">
            <text class="dig-icon">{{ dig.icon }}</text>
            <view class="dig-info">
              <text class="dig-name">{{ dig.name }}</text>
              <text class="dig-value">价值: {{ dig.value }}金币</text>
            </view>
          </view>
        </view>
        <view v-else class="empty-dig">
          <text class="empty-icon">⛏️</text>
          <text class="empty-text">开始挖矿吧!</text>
        </view>
      </view>

      <view class="mine-book-section">
        <text class="section-title">📖 矿石图鉴</text>
        <view class="mine-grid">
          <view 
            v-for="ore in mineTypes" 
            :key="ore.id" 
            :class="['mine-card', { dug: isOreDug(ore.id) }]"
          >
            <text class="ore-icon">{{ ore.icon }}</text>
            <text class="ore-name">{{ ore.name }}</text>
            <text class="ore-value">{{ ore.value }}金币</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { getUserData, saveUserData, mineTypes, getRandomInt } from '@/utils/index.js'

export default {
  data() {
    return {
      userData: {},
      isMining: false,
      isHitting: false,
      showOre: false,
      goldCount: 0,
      recentDigs: [],
      currentOre: null,
      miningTip: '点击矿洞开始挖矿',
      mineTimer: null,
      dugOreIds: []
    }
  },
  onLoad() {
    this.userData = getUserData()
    this.loadDugOre()
  },
  onUnload() {
    if (this.mineTimer) {
      clearTimeout(this.mineTimer)
    }
  },
  methods: {
    goBack() {
      uni.navigateBack()
    },
    loadDugOre() {
      const dug = uni.getStorageSync('dugOreIds') || []
      this.dugOreIds = dug
    },
    startMining() {
      if (this.isMining) return
      
      this.isMining = true
      this.miningTip = '正在挖掘中...'
      
      let hitCount = 0
      const hitInterval = setInterval(() => {
        this.isHitting = true
        setTimeout(() => {
          this.isHitting = false
        }, 200)
        
        hitCount++
        if (hitCount >= 3) {
          clearInterval(hitInterval)
          this.findOre()
        }
      }, 500)
    },
    endMining() {
      // 挖矿需要完成敲击次数
    },
    findOre() {
      const randomIndex = getRandomInt(0, mineTypes.length - 1)
      const ore = mineTypes[randomIndex]
      
      this.currentOre = ore
      this.showOre = true
      
      this.userData.gold += ore.value
      this.goldCount++
      
      this.recentDigs.unshift({
        id: Date.now(),
        icon: ore.icon,
        name: ore.name,
        value: ore.value
      })
      
      if (this.recentDigs.length > 5) {
        this.recentDigs.pop()
      }
      
      if (!this.dugOreIds.includes(ore.id)) {
        this.dugOreIds.push(ore.id)
        uni.setStorageSync('dugOreIds', this.dugOreIds)
      }
      
      saveUserData(this.userData)
      
      setTimeout(() => {
        this.isMining = false
        this.showOre = false
        this.currentOre = null
        this.miningTip = '点击矿洞开始挖矿'
      }, 2000)
    },
    isOreDug(oreId) {
      return this.dugOreIds.includes(oreId)
    }
  }
}
</script>

<style lang="scss">
.mining-container {
  min-height: 100vh;
  background: linear-gradient(180deg, #8b7355 0%, #d4c4a8 100%);
}

.mining-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, #5a4a3a 0%, #7d6b5a 100%);
  padding: 60rpx 30rpx 20rpx;
}

.back-btn {
  width: 60rpx;
  height: 60rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36rpx;
  color: #fff;
}

.header-title {
  font-size: 32rpx;
  color: #fff;
  font-weight: bold;
}

.header-right {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.9);
}

.mining-content {
  padding: 20rpx;
}

.mine-section {
  margin-bottom: 30rpx;
}

.mine {
  background: linear-gradient(180deg, #4a3a2a 0%, #2a1a0a 100%);
  border-radius: 30rpx;
  height: 400rpx;
  position: relative;
  overflow: hidden;
  box-shadow: 0 10rpx 30rpx rgba(0, 0, 0, 0.3);
}

.mine-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.rock {
  position: absolute;
  background: radial-gradient(circle at 30% 30%, #6a5a4a, #3a2a1a);
  border-radius: 20rpx;
}

.rock-1 {
  width: 150rpx;
  height: 100rpx;
  top: 20%;
  left: 10%;
}

.rock-2 {
  width: 120rpx;
  height: 80rpx;
  top: 40%;
  right: 15%;
}

.rock-3 {
  width: 180rpx;
  height: 120rpx;
  bottom: 20%;
  left: 20%;
}

.rock-4 {
  width: 100rpx;
  height: 70rpx;
  top: 60%;
  left: 50%;
}

.rock-5 {
  width: 130rpx;
  height: 90rpx;
  bottom: 10%;
  right: 10%;
}

.pickaxe {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 64rpx;
  transition: all 0.2s;
  
  &.mining {
    animation: swing 0.5s infinite;
  }
  
  &.hit {
    transform: translate(-50%, -50%) scale(1.2);
  }
}

@keyframes swing {
  0%, 100% {
    transform: translate(-50%, -50%) rotate(0deg);
  }
  50% {
    transform: translate(-50%, -50%) rotate(-30deg);
  }
}

.ore-display {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  opacity: 0;
  transition: opacity 0.5s;
  
  &.show {
    opacity: 1;
    animation: appear 0.5s ease-out;
  }
}

@keyframes appear {
  0% {
    transform: translate(-50%, -50%) scale(0.5);
    opacity: 0;
  }
  50% {
    transform: translate(-50%, -50%) scale(1.2);
  }
  100% {
    transform: translate(-50%, -50%) scale(1);
    opacity: 1;
  }
}

.ore-icon {
  font-size: 80rpx;
  display: block;
}

.ore-name {
  font-size: 28rpx;
  color: #ffd700;
  font-weight: bold;
}

.mining-tip {
  text-align: center;
  margin-top: 15rpx;
  
  text {
    font-size: 26rpx;
    color: #5a4a3a;
  }
}

.section-title {
  display: block;
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
}

.dig-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 25rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.05);
}

.dig-list {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
}

.dig-item {
  display: flex;
  align-items: center;
  padding: 15rpx;
  background: #f9faf3;
  border-radius: 15rpx;
}

.dig-icon {
  font-size: 40rpx;
  margin-right: 20rpx;
}

.dig-info {
  flex: 1;
}

.dig-name {
  display: block;
  font-size: 28rpx;
  color: #333;
}

.dig-value {
  font-size: 24rpx;
  color: #7d562d;
}

.empty-dig {
  text-align: center;
  padding: 40rpx;
}

.empty-icon {
  font-size: 64rpx;
  display: block;
  margin-bottom: 15rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #999;
}

.mine-book-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 25rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.05);
}

.mine-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15rpx;
}

.mine-card {
  background: #f9faf3;
  border-radius: 15rpx;
  padding: 20rpx;
  text-align: center;
  opacity: 0.5;
  
  &.dug {
    opacity: 1;
    background: linear-gradient(135deg, #fff8e0 0%, #ffe8c0 100%);
  }
}

.ore-icon {
  font-size: 48rpx;
  display: block;
  margin-bottom: 10rpx;
}

.ore-name {
  display: block;
  font-size: 26rpx;
  color: #333;
  margin-bottom: 5rpx;
}

.ore-value {
  font-size: 24rpx;
  color: #7d562d;
}
</style>