<template>
  <view class="farming-container">
    <view class="farming-header">
      <view class="back-btn" @click="goBack">
        <text>←</text>
      </view>
      <text class="header-title">🌱 种地</text>
      <view class="header-right">
        <text>💰 {{ userData.gold }}</text>
      </view>
    </view>

    <view class="farming-content">
      <view class="crop-select-section">
        <text class="section-title">选择作物</text>
        <view class="crop-grid">
          <view 
            v-for="crop in cropTypes" 
            :key="crop.id" 
            :class="['crop-card', { selected: selectedCrop?.id === crop.id }]"
            @click="selectCrop(crop)"
          >
            <text class="crop-icon">{{ crop.icon }}</text>
            <text class="crop-name">{{ crop.name }}</text>
            <view class="crop-stats">
              <text class="stat">⏱ {{ crop.growTime / 1000 }}秒</text>
              <text class="stat">📦 {{ crop.yield }}个</text>
              <text class="stat">⭐ {{ crop.exp }}经验</text>
            </view>
          </view>
        </view>
      </view>

      <view v-if="selectedCrop" class="plant-section">
        <text class="section-title">种植数量</text>
        <view class="quantity-selector">
          <view class="qty-btn" @click="decreaseQty">
            <text>-</text>
          </view>
          <text class="qty-value">{{ plantQty }}</text>
          <view class="qty-btn" @click="increaseQty">
            <text>+</text>
          </view>
        </view>
        
        <view class="plant-preview">
          <text class="preview-icon">{{ selectedCrop.icon }}</text>
          <text class="preview-text">将种植 {{ plantQty }} 个 {{ selectedCrop.name }}</text>
          <text class="preview-hint">预计产量: {{ plantQty * selectedCrop.yield }} 个</text>
        </view>
        
        <view class="plant-btn" @click="plant">
          <text>开始种植</text>
        </view>
      </view>

      <view class="tips-section">
        <text class="section-title">💡 种植小贴士</text>
        <view class="tips-list">
          <text class="tip">🌾 作物成熟后可收获，获得产量奖励</text>
          <text class="tip">⏰ 不同作物生长时间不同</text>
          <text class="tip">📈 收获可获得经验值，提升等级</text>
          <text class="tip">🎁 看广告收成产量更高</text>
        </view>
      </view>
    </view>

    <view v-if="showHarvestModal" class="harvest-modal">
      <view class="harvest-content">
        <text class="harvest-icon">🎉</text>
        <text class="harvest-title">恭喜收获!</text>
        <view class="harvest-detail">
          <text class="harvest-crop">{{ lastHarvest.crop.icon }} {{ lastHarvest.crop.name }}</text>
          <text class="harvest-amount">获得 {{ lastHarvest.amount }} 个</text>
        </view>
        <view class="harvest-options">
          <view class="option-btn normal" @click="normalHarvest">
            <text>普通收获</text>
            <text class="option-desc">+{{ lastHarvest.amount }} 实物</text>
          </view>
          <view class="option-btn ad" @click="adHarvest">
            <text>看广告收获</text>
            <text class="option-desc">+{{ lastHarvest.amount * 2 }} 可兑换助农值</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { getUserData, saveUserData, cropTypes, addZhNongZhi } from '@/utils/index.js'

export default {
  data() {
    return {
      userData: {},
      selectedCrop: null,
      plantQty: 1,
      showHarvestModal: false,
      lastHarvest: {
        crop: null,
        amount: 0
      }
    }
  },
  onLoad() {
    this.userData = getUserData()
  },
  methods: {
    goBack() {
      uni.navigateBack()
    },
    selectCrop(crop) {
      this.selectedCrop = crop
      this.plantQty = 1
    },
    increaseQty() {
      if (this.plantQty < 10) {
        this.plantQty++
      }
    },
    decreaseQty() {
      if (this.plantQty > 1) {
        this.plantQty--
      }
    },
    plant() {
      if (!this.selectedCrop) {
        uni.showToast({ title: '请选择作物', icon: 'none' })
        return
      }
      
      uni.showLoading({ title: '种植中...' })
      
      setTimeout(() => {
        uni.hideLoading()
        
        this.lastHarvest = {
          crop: this.selectedCrop,
          amount: this.plantQty * this.selectedCrop.yield
        }
        
        this.showHarvestModal = true
      }, 1500)
    },
    normalHarvest() {
      for (let i = 0; i < this.lastHarvest.amount; i++) {
        this.userData.inventory.push({
          id: Date.now() + i,
          type: this.lastHarvest.crop.name,
          icon: this.lastHarvest.crop.icon,
          amount: 1,
          source: 'farm'
        })
      }
      
      this.userData.exp += this.lastHarvest.crop.exp * this.plantQty
      this.checkLevelUp()
      
      saveUserData(this.userData)
      this.showHarvestModal = false
      
      uni.showToast({ title: `收获了${this.lastHarvest.amount}个${this.lastHarvest.crop.name}`, icon: 'none' })
    },
    adHarvest() {
      const amount = this.lastHarvest.amount * 2
      addZhNongZhi(amount, 'farm')
      
      this.userData.exp += this.lastHarvest.crop.exp * this.plantQty * 2
      this.checkLevelUp()
      
      saveUserData(this.userData)
      this.showHarvestModal = false
      
      uni.showToast({ title: `获得${amount}助农值`, icon: 'none' })
    },
    checkLevelUp() {
      const expNeeded = this.userData.level * 100
      if (this.userData.exp >= expNeeded) {
        this.userData.level++
        this.userData.exp -= expNeeded
        uni.showToast({ title: `升级了! 当前等级: ${this.userData.level}`, icon: 'none' })
      }
    }
  }
}
</script>

<style lang="scss">
.farming-container {
  min-height: 100vh;
  background: #f9faf3;
}

.farming-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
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

.farming-content {
  padding: 20rpx;
}

.section-title {
  display: block;
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
}

.crop-select-section {
  margin-bottom: 30rpx;
}

.crop-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15rpx;
}

.crop-card {
  background: #fff;
  border-radius: 15rpx;
  padding: 20rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.05);
  border: 2rpx solid transparent;
  transition: all 0.3s;
  
  &.selected {
    border-color: #3f6839;
    background: rgba(63, 104, 57, 0.05);
  }
}

.crop-icon {
  font-size: 56rpx;
  margin-bottom: 10rpx;
  display: block;
  text-align: center;
}

.crop-name {
  display: block;
  font-size: 28rpx;
  color: #333;
  font-weight: bold;
  text-align: center;
  margin-bottom: 10rpx;
}

.crop-stats {
  display: flex;
  flex-direction: column;
  gap: 5rpx;
}

.stat {
  font-size: 22rpx;
  color: #666;
}

.plant-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 25rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.05);
}

.quantity-selector {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 30rpx;
  margin-bottom: 20rpx;
}

.qty-btn {
  width: 60rpx;
  height: 60rpx;
  background: #f0f0f0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36rpx;
  color: #333;
  
  &:active {
    background: #e0e0e0;
  }
}

.qty-value {
  font-size: 48rpx;
  font-weight: bold;
  color: #333;
}

.plant-preview {
  background: #f9faf3;
  border-radius: 15rpx;
  padding: 20rpx;
  text-align: center;
  margin-bottom: 20rpx;
}

.preview-icon {
  font-size: 48rpx;
  margin-right: 10rpx;
}

.preview-text {
  font-size: 28rpx;
  color: #333;
  display: block;
  margin-bottom: 5rpx;
}

.preview-hint {
  font-size: 24rpx;
  color: #666;
}

.plant-btn {
  background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
  border-radius: 30rpx;
  padding: 25rpx;
  text-align: center;
  
  text {
    font-size: 30rpx;
    color: #fff;
    font-weight: bold;
  }
}

.tips-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 25rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.05);
}

.tips-list {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.tip {
  font-size: 26rpx;
  color: #666;
}

.harvest-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 40rpx;
}

.harvest-content {
  background: #fff;
  border-radius: 30rpx;
  width: 100%;
  max-width: 600rpx;
  padding: 40rpx;
  text-align: center;
}

.harvest-icon {
  font-size: 80rpx;
  display: block;
  margin-bottom: 20rpx;
}

.harvest-title {
  display: block;
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
}

.harvest-detail {
  background: #f9faf3;
  border-radius: 15rpx;
  padding: 20rpx;
  margin-bottom: 25rpx;
}

.harvest-crop {
  display: block;
  font-size: 32rpx;
  color: #333;
  margin-bottom: 10rpx;
}

.harvest-amount {
  font-size: 28rpx;
  color: #3f6839;
  font-weight: bold;
}

.harvest-options {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
}

.option-btn {
  border-radius: 20rpx;
  padding: 25rpx;
  
  &.normal {
    background: #f0f0f0;
    
    text {
      color: #666;
    }
  }
  
  &.ad {
    background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
    
    text {
      color: #fff;
    }
  }
  
  text {
    display: block;
    font-size: 28rpx;
    font-weight: bold;
    
    &.option-desc {
      font-size: 24rpx;
      font-weight: normal;
      margin-top: 5rpx;
    }
  }
}
</style>