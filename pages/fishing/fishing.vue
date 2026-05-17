<template>
  <view class="fishing-container">
    <view class="fishing-header">
      <view class="back-btn" @click="goBack">
        <text>←</text>
      </view>
      <text class="header-title">🎣 钓鱼</text>
      <view class="header-right">
        <text>🐟 {{ fishCount }}</text>
      </view>
    </view>

    <view class="fishing-content">
      <view class="pond-section">
        <view class="pond" @touchstart="startFishing" @touchend="endFishing">
          <view class="water-ripple" v-for="i in 3" :key="i" :class="['ripple', `ripple-${i}`]"></view>
          <view class="fishing-rod" :class="{ casting: isCasting }">
            <view class="rod-line"></view>
            <view class="float" :class="{ bobbing: isBobbing, caught: isCaught }">🎣</view>
          </view>
          <view class="fish-in-water" v-for="fish in swimmingFish" :key="fish.id" :style="{ left: fish.x + '%', top: fish.y + '%', animationDelay: fish.delay + 's' }">
            {{ fish.icon }}
          </view>
        </view>
        
        <view class="fishing-tip">
          <text>{{ fishingTip }}</text>
        </view>
      </view>

      <view class="catch-section">
        <text class="section-title">🎁 本次收获</text>
        <view v-if="recentCatches.length > 0" class="catch-list">
          <view v-for="catchItem in recentCatches" :key="catchItem.id" class="catch-item">
            <text class="catch-icon">{{ catchItem.icon }}</text>
            <view class="catch-info">
              <text class="catch-name">{{ catchItem.name }}</text>
              <text class="catch-value">价值: {{ catchItem.value }}金币</text>
            </view>
          </view>
        </view>
        <view v-else class="empty-catch">
          <text class="empty-icon">🐟</text>
          <text class="empty-text">开始钓鱼吧!</text>
        </view>
      </view>

      <view class="fish-book-section">
        <text class="section-title">📖 鱼类图鉴</text>
        <view class="fish-grid">
          <view 
            v-for="fish in fishTypes" 
            :key="fish.id" 
            :class="['fish-card', { caught: isFishCaught(fish.id) }]"
          >
            <text class="fish-icon">{{ fish.icon }}</text>
            <text class="fish-name">{{ fish.name }}</text>
            <text class="fish-value">{{ fish.value }}金币</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { getUserData, saveUserData, fishTypes, getRandomInt } from '@/utils/index.js'

export default {
  data() {
    return {
      userData: {},
      isCasting: false,
      isBobbing: false,
      isCaught: false,
      fishCount: 0,
      recentCatches: [],
      swimmingFish: [],
      fishingTip: '点击池塘开始钓鱼',
      catchTimer: null,
      caughtFishIds: []
    }
  },
  onLoad() {
    this.userData = getUserData()
    this.loadCaughtFish()
    this.initSwimmingFish()
  },
  onUnload() {
    if (this.catchTimer) {
      clearTimeout(this.catchTimer)
    }
  },
  methods: {
    goBack() {
      uni.navigateBack()
    },
    loadCaughtFish() {
      const caught = uni.getStorageSync('caughtFishIds') || []
      this.caughtFishIds = caught
    },
    initSwimmingFish() {
      this.swimmingFish = [
        { id: 1, icon: '🐟', x: 20, y: 30, delay: 0 },
        { id: 2, icon: '🐠', x: 60, y: 50, delay: 1 },
        { id: 3, icon: '🐟', x: 80, y: 40, delay: 2 },
        { id: 4, icon: '🐡', x: 40, y: 60, delay: 0.5 }
      ]
    },
    startFishing() {
      if (this.isCasting) return
      
      this.isCasting = true
      this.fishingTip = '等待鱼儿上钩...'
      
      this.catchTimer = setTimeout(() => {
        this.isBobbing = true
        
        setTimeout(() => {
          this.catchFish()
        }, getRandomInt(1000, 3000))
      }, 500)
    },
    endFishing() {
      if (!this.isBobbing) return
      
      this.catchFish()
    },
    catchFish() {
      if (this.catchTimer) {
        clearTimeout(this.catchTimer)
      }
      
      this.isCaught = true
      
      const randomIndex = getRandomInt(0, fishTypes.length - 1)
      const fish = fishTypes[randomIndex]
      
      this.userData.gold += fish.value
      this.fishCount++
      
      this.recentCatches.unshift({
        id: Date.now(),
        icon: fish.icon,
        name: fish.name,
        value: fish.value
      })
      
      if (this.recentCatches.length > 5) {
        this.recentCatches.pop()
      }
      
      if (!this.caughtFishIds.includes(fish.id)) {
        this.caughtFishIds.push(fish.id)
        uni.setStorageSync('caughtFishIds', this.caughtFishIds)
      }
      
      saveUserData(this.userData)
      
      setTimeout(() => {
        this.isCasting = false
        this.isBobbing = false
        this.isCaught = false
        this.fishingTip = '点击池塘开始钓鱼'
      }, 1500)
    },
    isFishCaught(fishId) {
      return this.caughtFishIds.includes(fishId)
    }
  }
}
</script>

<style lang="scss">
.fishing-container {
  min-height: 100vh;
  background: linear-gradient(180deg, #87ceeb 0%, #e0f4ff 100%);
}

.fishing-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, #1e90ff 0%, #4169e1 100%);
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

.fishing-content {
  padding: 20rpx;
}

.pond-section {
  margin-bottom: 30rpx;
}

.pond {
  background: linear-gradient(180deg, #1e90ff 0%, #006994 100%);
  border-radius: 30rpx;
  height: 400rpx;
  position: relative;
  overflow: hidden;
  box-shadow: 0 10rpx 30rpx rgba(0, 0, 0, 0.2);
}

.water-ripple {
  position: absolute;
  width: 100rpx;
  height: 100rpx;
  border: 2rpx solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  animation: ripple 3s infinite;
}

.ripple-1 {
  top: 20%;
  left: 30%;
}

.ripple-2 {
  top: 60%;
  left: 60%;
  animation-delay: 1s;
}

.ripple-3 {
  top: 40%;
  left: 70%;
  animation-delay: 2s;
}

@keyframes ripple {
  0% {
    transform: scale(0.5);
    opacity: 1;
  }
  100% {
    transform: scale(2);
    opacity: 0;
  }
}

.fishing-rod {
  position: absolute;
  top: -20rpx;
  right: 50rpx;
  transform-origin: top center;
  transition: transform 0.5s;
  
  &.casting {
    transform: rotate(-30deg);
  }
}

.rod-line {
  width: 2rpx;
  height: 200rpx;
  background: #8b4513;
  position: absolute;
  top: 60rpx;
  right: 20rpx;
  transform: rotate(90deg);
}

.float {
  position: absolute;
  top: 240rpx;
  right: 60rpx;
  font-size: 36rpx;
  transition: all 0.3s;
  
  &.bobbing {
    animation: bob 0.5s infinite;
  }
  
  &.caught {
    transform: translateY(-30rpx);
  }
}

@keyframes bob {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10rpx);
  }
}

.fish-in-water {
  position: absolute;
  font-size: 40rpx;
  animation: swim 4s infinite ease-in-out;
}

@keyframes swim {
  0%, 100% {
    transform: translateX(0);
  }
  50% {
    transform: translateX(30rpx);
  }
}

.fishing-tip {
  text-align: center;
  margin-top: 15rpx;
  
  text {
    font-size: 26rpx;
    color: #666;
  }
}

.catch-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 25rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.05);
}

.section-title {
  display: block;
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
}

.catch-list {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
}

.catch-item {
  display: flex;
  align-items: center;
  padding: 15rpx;
  background: #f9faf3;
  border-radius: 15rpx;
}

.catch-icon {
  font-size: 40rpx;
  margin-right: 20rpx;
}

.catch-info {
  flex: 1;
}

.catch-name {
  display: block;
  font-size: 28rpx;
  color: #333;
}

.catch-value {
  font-size: 24rpx;
  color: #3f6839;
}

.empty-catch {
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

.fish-book-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 25rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.05);
}

.fish-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15rpx;
}

.fish-card {
  background: #f9faf3;
  border-radius: 15rpx;
  padding: 20rpx;
  text-align: center;
  opacity: 0.5;
  
  &.caught {
    opacity: 1;
    background: linear-gradient(135deg, #e8f8e0 0%, #d4e8c4 100%);
  }
}

.fish-icon {
  font-size: 48rpx;
  display: block;
  margin-bottom: 10rpx;
}

.fish-name {
  display: block;
  font-size: 26rpx;
  color: #333;
  margin-bottom: 5rpx;
}

.fish-value {
  font-size: 24rpx;
  color: #3f6839;
}

.bottom-space {
  height: 30rpx;
}
</style>
