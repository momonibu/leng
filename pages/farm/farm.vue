<template>
  <!-- 农场页面容器 -->
  <view class="farm-container">
    <!-- 顶部导航栏 -->
    <view class="farm-header">
      <text class="header-title">🏡 我的农场</text>
      <view class="header-stats">
        <text class="stat-item">💰 {{ userData.gold }}</text>
        <text class="stat-item">💎 {{ userData.zhNongZhi }}</text>
      </view>
    </view>

    <!-- 导航标签 -->
    <view class="farm-nav">
      <view 
        v-for="tab in navTabs" 
        :key="tab.id" 
        :class="['nav-item', { active: activeTab === tab.id }]"
        @click="activeTab = tab.id"
      >
        <text class="nav-icon">{{ tab.icon }}</text>
        <text class="nav-text">{{ tab.name }}</text>
      </view>
    </view>

    <!-- 主要内容区 -->
    <view class="farm-content">
      <!-- 农田区域 -->
      <view v-if="activeTab === 'land'" class="land-section">
        <view class="land-grid">
          <view 
            v-for="(land, index) in farmLand" 
            :key="index" 
            :class="['land-cell', { planted: land.crop, ready: land.ready, empty: !land.crop }]"
            @click="handleLandClick(index)"
          >
            <view v-if="land.crop" class="crop-info">
              <text class="crop-icon">{{ land.crop.icon }}</text>
              <text class="crop-name">{{ land.crop.name }}</text>
              <view v-if="!land.ready" class="crop-progress">
                <view class="progress-bar" :style="{ width: land.progress + '%' }"></view>
              </view>
              <text v-if="land.ready" class="ready-text">可收获</text>
            </view>
            <view v-else class="empty-land">
              <text class="empty-icon">🌱</text>
              <text class="empty-text">空地</text>
            </view>
          </view>
        </view>
        
        <!-- 种植弹窗 -->
        <view v-if="showPlantModal" class="modal-overlay" @click="showPlantModal = false">
          <view class="modal-content" @click.stop>
            <text class="modal-title">选择作物</text>
            <view class="crop-list">
              <view 
                v-for="crop in cropTypes" 
                :key="crop.id" 
                class="crop-item"
                @click="plantCrop(crop)"
              >
                <text class="crop-icon-lg">{{ crop.icon }}</text>
                <text class="crop-name">{{ crop.name }}</text>
                <text class="crop-info-text">生长时间: {{ crop.growTime / 1000 }}秒</text>
                <text class="crop-yield">产量: {{ crop.yield }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 牧场区域 -->
      <view v-if="activeTab === 'animal'" class="animal-section">
        <view class="animal-list">
          <view v-for="(animal, index) in animals" :key="index" class="animal-card">
            <text class="animal-icon">{{ animal.icon }}</text>
            <view class="animal-info">
              <text class="animal-name">{{ animal.name }}</text>
              <text class="animal-product">{{ animal.produce }} x{{ animal.produceCount }}</text>
            </view>
            <view v-if="!animal.ready" class="animal-timer">{{ formatTime(animal.timeLeft) }}</view>
            <view v-else class="harvest-btn" @click="harvestAnimal(index)">收获</view>
          </view>
        </view>
        
        <!-- 添加动物 -->
        <view v-if="animals.length < 5" class="add-animal" @click="showAnimalModal = true">
          <text class="add-icon">+</text>
          <text class="add-text">添加动物</text>
        </view>
        
        <!-- 动物选择弹窗 -->
        <view v-if="showAnimalModal" class="modal-overlay" @click="showAnimalModal = false">
          <view class="modal-content" @click.stop>
            <text class="modal-title">选择动物</text>
            <view class="animal-list-modal">
              <view 
                v-for="animal in animalTypes" 
                :key="animal.id" 
                class="animal-item"
                @click="buyAnimal(animal)"
              >
                <text class="animal-icon-lg">{{ animal.icon }}</text>
                <text class="animal-name">{{ animal.name }}</text>
                <text class="animal-product">{{ animal.produce }} x{{ animal.produceCount }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 好友区域 -->
      <view v-if="activeTab === 'friend'" class="friend-section">
        <view class="friend-list">
          <view v-for="(friend, index) in friends" :key="index" class="friend-card">
            <view class="friend-avatar">{{ friend.avatar }}</view>
            <view class="friend-info">
              <text class="friend-name">{{ friend.name }}</text>
              <text class="friend-status">{{ friend.status }}</text>
            </view>
            <view class="friend-action">
              <text v-if="friend.canSteal" class="steal-btn" @click="stealFromFriend(index)">偷菜</text>
              <text v-else class="no-steal">无菜可偷</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 底部占位 -->
    <view class="bottom-space"></view>
  </view>
</template>

<script>
/**
 * 农场页面组件
 * 功能：农田种植、牧场养殖、好友偷菜等农场游戏核心玩法
 */
import { getUserData, saveUserData, cropTypes, animalTypes, getRandomInt } from '@/utils/index.js'

export default {
  /**
   * 组件数据
   */
  data() {
    return {
      // 用户数据
      userData: {},
      // 当前选中的标签页
      activeTab: 'land',
      // 导航标签列表
      navTabs: [
        { id: 'land', name: '农田', icon: '🌾' },
        { id: 'animal', name: '牧场', icon: '🐄' },
        { id: 'friend', name: '好友', icon: '👥' }
      ],
      // 农田数据
      farmLand: [],
      // 动物列表
      animals: [],
      // 好友列表（模拟数据）
      friends: [
        { avatar: '👨‍🌾', name: '农场达人', status: '有3块地可偷', canSteal: true },
        { avatar: '👩‍🌾', name: '田园牧歌', status: '作物刚种下', canSteal: false },
        { avatar: '🧑‍🌾', name: '快乐农夫', status: '有1块地可偷', canSteal: true }
      ],
      // 种植弹窗显示状态
      showPlantModal: false,
      // 动物弹窗显示状态
      showAnimalModal: false,
      // 选中的土地索引
      selectedLandIndex: -1,
      // 定时器数组（用于清理）
      timers: []
    }
  },
  
  /**
   * 页面加载时触发
   */
  onLoad() {
    this.loadData()
    this.startTimers()
  },
  
  /**
   * 页面卸载时触发
   */
  onUnload() {
    this.clearTimers()
  },
  
  /**
   * 方法集合
   */
  methods: {
    /**
     * 加载用户数据
     */
    loadData() {
      this.userData = getUserData()
      this.farmLand = this.userData.farmLand.length > 0 ? this.userData.farmLand : this.initFarmLand()
      this.animals = this.userData.animals.length > 0 ? this.userData.animals : []
    },
    
    /**
     * 初始化农田数据
     */
    initFarmLand() {
      const land = []
      for (let i = 0; i < 6; i++) {
        land.push({
          crop: null,
          plantedAt: 0,
          ready: false,
          progress: 0
        })
      }
      return land
    },
    
    /**
     * 启动所有定时器
     */
    startTimers() {
      this.clearTimers()
      
      // 启动农田生长定时器
      this.farmLand.forEach((land, index) => {
        if (land.crop && !land.ready) {
          this.startLandTimer(index)
        }
      })
      
      // 启动动物产出定时器
      this.animals.forEach((animal, index) => {
        if (!animal.ready) {
          this.startAnimalTimer(index)
        }
      })
    },
    
    /**
     * 启动单个农田的生长定时器
     * @param {number} index - 农田索引
     */
    startLandTimer(index) {
      const timer = setInterval(() => {
        const land = this.farmLand[index]
        if (!land.crop || land.ready) {
          clearInterval(timer)
          return
        }
        
        const now = Date.now()
        const elapsed = now - land.plantedAt
        const progress = Math.min((elapsed / land.crop.growTime) * 100, 100)
        
        this.farmLand[index].progress = progress
        
        // 作物成熟
        if (progress >= 100) {
          this.farmLand[index].ready = true
          clearInterval(timer)
          uni.showToast({ title: `${land.crop.name}成熟了!`, icon: 'none' })
        }
        
        this.saveFarmData()
      }, 1000)
      
      this.timers.push(timer)
    },
    
    /**
     * 启动单个动物的产出定时器
     * @param {number} index - 动物索引
     */
    startAnimalTimer(index) {
      const timer = setInterval(() => {
        const animal = this.animals[index]
        if (animal.ready) {
          clearInterval(timer)
          return
        }
        
        if (animal.timeLeft > 0) {
          this.animals[index].timeLeft -= 1000
        } else {
          this.animals[index].ready = true
          clearInterval(timer)
          uni.showToast({ title: `${animal.name}产出了!`, icon: 'none' })
        }
        
        this.saveFarmData()
      }, 1000)
      
      this.timers.push(timer)
    },
    
    /**
     * 清理所有定时器
     */
    clearTimers() {
      this.timers.forEach(timer => clearInterval(timer))
      this.timers = []
    },
    
    /**
     * 处理农田点击事件
     * @param {number} index - 农田索引
     */
    handleLandClick(index) {
      const land = this.farmLand[index]
      
      if (land.ready) {
        // 收获作物
        this.harvestCrop(index)
      } else if (!land.crop) {
        // 打开种植弹窗
        this.selectedLandIndex = index
        this.showPlantModal = true
      }
    },
    
    /**
     * 种植作物
     * @param {object} crop - 作物类型
     */
    plantCrop(crop) {
      this.farmLand[this.selectedLandIndex] = {
        crop,
        plantedAt: Date.now(),
        ready: false,
        progress: 0
      }
      
      this.showPlantModal = false
      this.startLandTimer(this.selectedLandIndex)
      this.saveFarmData()
      
      uni.showToast({ title: `种下了${crop.name}`, icon: 'none' })
    },
    
    /**
     * 收获作物
     * @param {number} index - 农田索引
     */
    harvestCrop(index) {
      const land = this.farmLand[index]
      const yieldAmount = land.crop.yield
      
      this.userData.harvestCount++
      this.userData.inventory.push({
        id: Date.now(),
        type: land.crop.name,
        icon: land.crop.icon,
        amount: yieldAmount,
        source: 'farm'
      })
      
      // 重置农田状态
      this.farmLand[index] = {
        crop: null,
        plantedAt: 0,
        ready: false,
        progress: 0
      }
      
      this.saveFarmData()
      
      uni.showToast({ title: `收获了${yieldAmount}个${land.crop.name}`, icon: 'none' })
    },
    
    /**
     * 收获动物产出
     * @param {number} index - 动物索引
     */
    harvestAnimal(index) {
      const animal = this.animals[index]
      
      this.userData.inventory.push({
        id: Date.now(),
        type: animal.produce,
        icon: animal.produce,
        amount: animal.produceCount,
        source: 'farm'
      })
      
      // 重置动物状态
      this.animals[index].ready = false
      this.animals[index].timeLeft = animal.produceTime
      this.startAnimalTimer(index)
      
      this.saveFarmData()
      
      uni.showToast({ title: `收获了${animal.produceCount}个${animal.produce}`, icon: 'none' })
    },
    
    /**
     * 购买动物
     * @param {object} animal - 动物类型
     */
    buyAnimal(animal) {
      if (this.userData.gold < 50) {
        uni.showToast({ title: '金币不足', icon: 'none' })
        return
      }
      
      if (this.animals.length >= 5) {
        uni.showToast({ title: '牧场已满', icon: 'none' })
        return
      }
      
      this.userData.gold -= 50
      this.animals.push({
        ...animal,
        ready: false,
        timeLeft: animal.produceTime
      })
      
      this.showAnimalModal = false
      this.startAnimalTimer(this.animals.length - 1)
      this.saveFarmData()
      
      uni.showToast({ title: `购买了${animal.name}`, icon: 'none' })
    },
    
    /**
     * 偷取好友作物
     * @param {number} index - 好友索引
     */
    stealFromFriend(index) {
      const friend = this.friends[index]
      const stealAmount = getRandomInt(1, 3)
      
      this.userData.inventory.push({
        id: Date.now(),
        type: '偷来的作物',
        icon: '🌾',
        amount: stealAmount,
        source: 'steal'
      })
      
      friend.canSteal = false
      friend.status = '已偷过'
      
      this.saveFarmData()
      
      uni.showToast({ title: `偷到了${stealAmount}个作物`, icon: 'none' })
    },
    
    /**
     * 保存农场数据到本地存储
     */
    saveFarmData() {
      this.userData.farmLand = this.farmLand
      this.userData.animals = this.animals
      saveUserData(this.userData)
    },
    
    /**
     * 格式化时间（毫秒转分秒）
     * @param {number} ms - 毫秒数
     */
    formatTime(ms) {
      const seconds = Math.floor(ms / 1000)
      const minutes = Math.floor(seconds / 60)
      const secs = seconds % 60
      return `${minutes}:${secs.toString().padStart(2, '0')}`
    }
  }
}
</script>

<style lang="scss">
.farm-container {
  min-height: 100vh;
  background: #f9faf3;
  padding-bottom: 120rpx;
}

.farm-header {
  background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
  padding: 60rpx 30rpx 20rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-title {
  font-size: 36rpx;
  color: #fff;
  font-weight: bold;
}

.header-stats {
  display: flex;
  gap: 20rpx;
}

.stat-item {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.9);
}

.farm-nav {
  display: flex;
  background: #fff;
  padding: 10rpx 20rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.05);
}

.nav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20rpx;
  border-radius: 15rpx;
  transition: all 0.3s;
  
  &.active {
    background: rgba(63, 104, 57, 0.1);
    
    .nav-text {
      color: #3f6839;
      font-weight: bold;
    }
  }
}

.nav-icon {
  font-size: 40rpx;
  margin-bottom: 8rpx;
}

.nav-text {
  font-size: 24rpx;
  color: #666;
}

.farm-content {
  padding: 20rpx;
}

.land-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 20rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.05);
}

.land-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
}

.land-cell {
  aspect-ratio: 1;
  border-radius: 15rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  
  &.empty {
    background: linear-gradient(135deg, #e8f0e8 0%, #d4e8d4 100%);
    border: 2rpx dashed #3f6839;
  }
  
  &.planted {
    background: linear-gradient(135deg, #fff8e0 0%, #ffe8c0 100%);
  }
  
  &.ready {
    background: linear-gradient(135deg, #e8f8e0 0%, #d4e8c4 100%);
  }
}

.crop-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 15rpx;
}

.crop-icon {
  font-size: 48rpx;
  margin-bottom: 8rpx;
}

.crop-name {
  font-size: 22rpx;
  color: #333;
  margin-bottom: 10rpx;
}

.crop-progress {
  width: 100%;
  height: 8rpx;
  background: #eee;
  border-radius: 4rpx;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #3f6839 0%, #5a8a5a 100%);
  transition: width 1s;
}

.ready-text {
  font-size: 20rpx;
  color: #3f6839;
  font-weight: bold;
  margin-top: 8rpx;
}

.empty-land {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.empty-icon {
  font-size: 40rpx;
  opacity: 0.5;
}

.empty-text {
  font-size: 22rpx;
  color: #999;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 40rpx;
}

.modal-content {
  background: #fff;
  border-radius: 20rpx;
  width: 100%;
  max-width: 600rpx;
  padding: 30rpx;
}

.modal-title {
  display: block;
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  text-align: center;
  margin-bottom: 20rpx;
}

.crop-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15rpx;
}

.crop-item {
  background: #f9faf3;
  border-radius: 15rpx;
  padding: 20rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  
  &:active {
    background: #e8f0e8;
  }
}

.crop-icon-lg {
  font-size: 56rpx;
  margin-bottom: 10rpx;
}

.crop-info-text {
  font-size: 22rpx;
  color: #666;
  margin-bottom: 5rpx;
}

.crop-yield {
  font-size: 22rpx;
  color: #3f6839;
}

.animal-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 20rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.05);
}

.animal-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15rpx;
}

.animal-card {
  background: linear-gradient(135deg, #fff8e0 0%, #ffe8c0 100%);
  border-radius: 15rpx;
  padding: 20rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.animal-icon {
  font-size: 56rpx;
  margin-bottom: 10rpx;
}

.animal-info {
  text-align: center;
  margin-bottom: 10rpx;
}

.animal-name {
  display: block;
  font-size: 26rpx;
  color: #333;
  font-weight: bold;
}

.animal-product {
  font-size: 22rpx;
  color: #666;
}

.animal-timer {
  font-size: 24rpx;
  color: #7d562d;
  font-weight: bold;
}

.harvest-btn {
  background: #3f6839;
  color: #fff;
  padding: 10rpx 30rpx;
  border-radius: 20rpx;
  font-size: 24rpx;
}

.add-animal {
  background: #f9faf3;
  border: 2rpx dashed #3f6839;
  border-radius: 15rpx;
  padding: 30rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-top: 15rpx;
  
  &:active {
    background: #e8f0e8;
  }
}

.add-icon {
  font-size: 48rpx;
  color: #3f6839;
}

.add-text {
  font-size: 24rpx;
  color: #666;
}

.animal-list-modal {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
}

.animal-item {
  background: #f9faf3;
  border-radius: 15rpx;
  padding: 20rpx;
  display: flex;
  align-items: center;
  
  &:active {
    background: #e8f0e8;
  }
}

.animal-icon-lg {
  font-size: 56rpx;
  margin-right: 20rpx;
}

.friend-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 20rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.05);
}

.friend-list {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
}

.friend-card {
  display: flex;
  align-items: center;
  padding: 20rpx;
  background: #f9faf3;
  border-radius: 15rpx;
}

.friend-avatar {
  width: 80rpx;
  height: 80rpx;
  background: rgba(63, 104, 57, 0.1);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  margin-right: 20rpx;
}

.friend-info {
  flex: 1;
}

.friend-name {
  display: block;
  font-size: 28rpx;
  color: #333;
  font-weight: bold;
}

.friend-status {
  font-size: 22rpx;
  color: #666;
}

.friend-action {
  margin-left: 20rpx;
}

.steal-btn {
  background: #ff6b6b;
  color: #fff;
  padding: 10rpx 25rpx;
  border-radius: 20rpx;
  font-size: 24rpx;
}

.no-steal {
  font-size: 24rpx;
  color: #999;
}

.bottom-space {
  height: 20rpx;
}
</style>