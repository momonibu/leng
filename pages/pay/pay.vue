<template>
  <view class="pay-container">
    <view class="pay-header">
      <view class="back-btn" @click="goBack">
        <text>←</text>
      </view>
      <text class="header-title">💳 生活缴费</text>
      <view class="header-right">
        <text>💎 {{ userData.zhNongZhi }}</text>
      </view>
    </view>

    <view class="pay-content">
      <view class="balance-card">
        <view class="balance-header">
          <text class="balance-label">可用助农值</text>
          <text class="balance-rate">120助农值 = 1元</text>
        </view>
        <view class="balance-main">
          <text class="balance-value">{{ userData.zhNongZhi }}</text>
          <text class="balance-unit">助农值</text>
        </view>
        <view class="balance-equivalent">
          <text>≈ {{ zhNongZhiToRMB(userData.zhNongZhi) }} 元</text>
        </view>
      </view>

      <view class="pay-types">
        <text class="section-title">选择缴费类型</text>
        <view class="pay-grid">
          <view 
            v-for="payType in payTypes" 
            :key="payType.id" 
            :class="['pay-card', { selected: selectedPayType?.id === payType.id }]"
            @click="selectPayType(payType)"
          >
            <text class="pay-icon">{{ payType.icon }}</text>
            <text class="pay-name">{{ payType.name }}</text>
            <text class="pay-min">最低 {{ payType.minAmount }}元</text>
          </view>
        </view>
      </view>

      <view v-if="selectedPayType" class="amount-section">
        <text class="section-title">充值金额</text>
        <view class="amount-options">
          <view 
            v-for="amount in amountOptions" 
            :key="amount" 
            :class="['amount-btn', { selected: selectedAmount === amount }]"
            @click="selectAmount(amount)"
          >
            <text>{{ amount }}元</text>
          </view>
        </view>
        
        <view class="custom-amount">
          <text class="custom-label">自定义金额</text>
          <input 
            class="custom-input" 
            type="number" 
            placeholder="输入金额" 
            v-model="customAmount"
            @input="onCustomAmount"
          />
        </view>
      </view>

      <view v-if="selectedPayType && selectedAmount" class="info-section">
        <text class="section-title">缴费信息</text>
        <view class="info-list">
          <view class="info-item">
            <text class="info-label">缴费类型</text>
            <text class="info-value">{{ selectedPayType.icon }} {{ selectedPayType.name }}</text>
          </view>
          <view class="info-item">
            <text class="info-label">充值金额</text>
            <text class="info-value">¥{{ selectedAmount }}</text>
          </view>
          <view class="info-item">
            <text class="info-label">消耗助农值</text>
            <text class="info-value highlight">{{ selectedAmount * 120 }}</text>
          </view>
        </view>
      </view>

      <view class="tips-section">
        <text class="section-title">💡 温馨提示</text>
        <view class="tips-list">
          <text class="tip">📅 每日最多兑换100元，每月最多兑换500元</text>
          <text class="tip">⚡ 缴费将在1-3个工作日内到账</text>
          <text class="tip">📞 如有疑问请联系客服</text>
        </view>
      </view>

      <view class="submit-btn" :class="{ disabled: !canSubmit }" @click="submitPay">
        <text>确认兑换</text>
      </view>
    </view>

    <view v-if="showSuccessModal" class="success-modal">
      <view class="success-content">
        <text class="success-icon">🎉</text>
        <text class="success-title">兑换成功!</text>
        <text class="success-desc">你的{{ selectedPayType?.name }}充值已提交</text>
        <text class="success-amount">充值金额: ¥{{ selectedAmount }}</text>
        <view class="success-btn" @click="closeSuccessModal">
          <text>好的</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { getUserData, saveUserData, zhNongZhiToRMB, payTypes } from '@/utils/index.js'

export default {
  data() {
    return {
      userData: {},
      selectedPayType: null,
      selectedAmount: null,
      customAmount: '',
      amountOptions: [10, 20, 50, 100],
      showSuccessModal: false
    }
  },
  computed: {
    canSubmit() {
      if (!this.selectedPayType || !this.selectedAmount) return false
      if (this.selectedAmount < this.selectedPayType.minAmount) return false
      const cost = this.selectedAmount * 120
      return cost <= this.userData.zhNongZhi
    }
  },
  onLoad() {
    this.userData = getUserData()
  },
  methods: {
    goBack() {
      uni.navigateBack()
    },
    selectPayType(payType) {
      this.selectedPayType = payType
      this.selectedAmount = null
      this.customAmount = ''
    },
    selectAmount(amount) {
      this.selectedAmount = amount
      this.customAmount = ''
    },
    onCustomAmount(e) {
      const value = parseInt(e.detail.value) || 0
      this.customAmount = e.detail.value
      this.selectedAmount = value
    },
    submitPay() {
      if (!this.canSubmit) return
      
      const cost = this.selectedAmount * 120
      this.userData.zhNongZhi -= cost
      saveUserData(this.userData)
      
      this.showSuccessModal = true
    },
    closeSuccessModal() {
      this.showSuccessModal = false
      this.selectedPayType = null
      this.selectedAmount = null
      this.customAmount = ''
      this.userData = getUserData()
    }
  }
}
</script>

<style lang="scss">
.pay-container {
  min-height: 100vh;
  background: #f9faf3;
}

.pay-header {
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

.pay-content {
  padding: 20rpx;
}

.section-title {
  display: block;
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 15rpx;
}

.balance-card {
  background: linear-gradient(135deg, #6b8a6b 0%, #3f6839 100%);
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  color: #fff;
}

.balance-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.balance-label {
  font-size: 26rpx;
}

.balance-rate {
  font-size: 24rpx;
  opacity: 0.8;
}

.balance-main {
  display: flex;
  align-items: baseline;
  margin-bottom: 10rpx;
}

.balance-value {
  font-size: 56rpx;
  font-weight: bold;
}

.balance-unit {
  font-size: 24rpx;
  margin-left: 10rpx;
  opacity: 0.8;
}

.balance-equivalent {
  font-size: 26rpx;
  opacity: 0.8;
}

.pay-types {
  margin-bottom: 30rpx;
}

.pay-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15rpx;
}

.pay-card {
  background: #fff;
  border-radius: 15rpx;
  padding: 25rpx 15rpx;
  text-align: center;
  border: 2rpx solid transparent;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.05);
  transition: all 0.3s;
  
  &.selected {
    border-color: #3f6839;
    background: rgba(63, 104, 57, 0.05);
  }
}

.pay-icon {
  font-size: 48rpx;
  display: block;
  margin-bottom: 10rpx;
}

.pay-name {
  display: block;
  font-size: 26rpx;
  color: #333;
  font-weight: bold;
  margin-bottom: 8rpx;
}

.pay-min {
  font-size: 22rpx;
  color: #999;
}

.amount-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 25rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.05);
}

.amount-options {
  display: flex;
  flex-wrap: wrap;
  gap: 15rpx;
  margin-bottom: 20rpx;
}

.amount-btn {
  padding: 15rpx 30rpx;
  background: #f9faf3;
  border-radius: 30rpx;
  border: 2rpx solid transparent;
  transition: all 0.3s;
  
  &.selected {
    background: rgba(63, 104, 57, 0.1);
    border-color: #3f6839;
    
    text {
      color: #3f6839;
      font-weight: bold;
    }
  }
  
  text {
    font-size: 26rpx;
    color: #666;
  }
}

.custom-amount {
  display: flex;
  align-items: center;
}

.custom-label {
  font-size: 26rpx;
  color: #666;
  margin-right: 20rpx;
}

.custom-input {
  flex: 1;
  background: #f9faf3;
  border-radius: 10rpx;
  padding: 15rpx 20rpx;
  font-size: 28rpx;
}

.info-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 25rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.05);
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15rpx;
  background: #f9faf3;
  border-radius: 15rpx;
}

.info-label {
  font-size: 26rpx;
  color: #666;
}

.info-value {
  font-size: 26rpx;
  color: #333;
  font-weight: bold;
  
  &.highlight {
    color: #3f6839;
    font-size: 32rpx;
  }
}

.tips-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 25rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.05);
}

.tips-list {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.tip {
  font-size: 24rpx;
  color: #666;
}

.submit-btn {
  background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
  border-radius: 30rpx;
  padding: 25rpx;
  text-align: center;
  margin-bottom: 30rpx;
  
  &.disabled {
    opacity: 0.5;
  }
  
  text {
    font-size: 32rpx;
    color: #fff;
    font-weight: bold;
  }
}

.success-modal {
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

.success-content {
  background: #fff;
  border-radius: 30rpx;
  width: 100%;
  max-width: 600rpx;
  padding: 40rpx;
  text-align: center;
}

.success-icon {
  font-size: 80rpx;
  display: block;
  margin-bottom: 20rpx;
}

.success-title {
  display: block;
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 15rpx;
}

.success-desc {
  display: block;
  font-size: 28rpx;
  color: #666;
  margin-bottom: 10rpx;
}

.success-amount {
  display: block;
  font-size: 32rpx;
  color: #3f6839;
  font-weight: bold;
  margin-bottom: 30rpx;
}

.success-btn {
  background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
  border-radius: 30rpx;
  padding: 20rpx;
  
  text {
    font-size: 28rpx;
    color: #fff;
    font-weight: bold;
  }
}
</style>