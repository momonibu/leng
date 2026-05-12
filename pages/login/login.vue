<template>
  <!-- 登录页面容器 -->
  <view class="login-container">
    <!-- 背景装饰层 -->
    <view class="login-bg">
      <view class="bg-circle bg-circle-1"></view>
      <view class="bg-circle bg-circle-2"></view>
      <view class="bg-circle bg-circle-3"></view>
    </view>
    
    <!-- 登录内容区 -->
    <view class="login-content">
      <!-- Logo区域 -->
      <view class="logo-section">
        <view class="logo-icon">🌱</view>
        <text class="app-name">乐耕有道农场</text>
        <text class="app-slogan">玩游戏·助农·赚生活缴费</text>
      </view>
      
      <!-- 登录表单 -->
      <view class="login-form">
        <view class="login-btn" @click="handleLogin">
          <text class="btn-icon">📱</text>
          <text class="btn-text">一键登录</text>
        </view>
        
        <view class="login-hint">
          <text>登录即代表同意</text>
          <text class="link">用户协议</text>
          <text>和</text>
          <text class="link">隐私政策</text>
        </view>
      </view>
      
      <!-- 特色功能展示 -->
      <view class="features">
        <view class="feature-item">
          <text class="feature-icon">🎮</text>
          <text class="feature-text">趣味农场</text>
        </view>
        <view class="feature-item">
          <text class="feature-icon">💰</text>
          <text class="feature-text">赚助农值</text>
        </view>
        <view class="feature-item">
          <text class="feature-icon">💳</text>
          <text class="feature-text">生活缴费</text>
        </view>
      </view>
    </view>
    
    <!-- 模式选择弹窗 -->
    <view v-if="showGuide" class="guide-overlay">
      <view class="guide-content">
        <view class="guide-header">
          <text class="guide-title">欢迎加入乐耕有道农场</text>
          <text class="guide-subtitle">选择你的玩法模式</text>
        </view>
        
        <view class="guide-options">
          <view class="option-card farm-option" @click="chooseMode('farm')">
            <view class="option-icon">🌾</view>
            <text class="option-title">玩农场游戏</text>
            <text class="option-desc">种地产菜，兑换助农值交水电费</text>
            <view class="option-benefit">
              <text>轻松休闲</text>
            </view>
          </view>
          
          <view class="option-card task-option" @click="chooseMode('task')">
            <view class="option-icon">📺</view>
            <text class="option-title">做广告任务</text>
            <text class="option-desc">批量看广告，快速赚助农值</text>
            <view class="option-benefit">
              <text>高效赚钱</text>
            </view>
          </view>
        </view>
        
        <view class="newbie-gift">
          <text class="gift-icon">🎁</text>
          <text class="gift-text">新用户专享：登录即送100助农值</text>
          <text class="gift-hint">（1天后解冻可使用）</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
/**
 * Login Page - 登录页面
 * 功能：用户登录、模式选择引导
 */
export default {
  data() {
    return {
      showGuide: false,      // 是否显示模式选择弹窗
      hasShownGuide: false   // 是否已显示过引导
    }
  },
  
  /**
   * 页面加载时检查登录状态
   */
  onLoad() {
    this.checkLoginStatus()
  },
  
  methods: {
    /**
     * 检查登录状态
     * 如果已登录且已显示过引导，直接跳转到首页
     */
    checkLoginStatus() {
      const isLoggedIn = uni.getStorageSync('isLoggedIn')
      this.hasShownGuide = uni.getStorageSync('hasShownGuide')
      
      if (!isLoggedIn) {
        this.showGuide = false
      } else if (!this.hasShownGuide) {
        this.showGuide = true
      } else {
        this.goToHome()
      }
    },
    
    /**
     * 处理登录逻辑
     * 模拟一键登录，保存用户信息
     */
    handleLogin() {
      uni.showLoading({ title: '登录中...' })
      
      // 模拟登录请求延迟
      setTimeout(() => {
        uni.hideLoading()
        
        // 保存登录状态
        uni.setStorageSync('isLoggedIn', true)
        
        // 保存用户基础信息
        uni.setStorageSync('userInfo', {
          nickname: '农场玩家',
          avatar: '',
          level: 1,
          exp: 0,
          isVip: false
        })
        
        // 显示模式选择引导（首次登录）
        if (!this.hasShownGuide) {
          this.showGuide = true
          uni.setStorageSync('hasShownGuide', true)
          
          // 新用户赠送100助农值（冻结状态）
          this.initNewUserData()
        } else {
          this.goToHome()
        }
      }, 1500)
    },
    
    /**
     * 初始化新用户数据
     * 赠送100助农值，1天后解冻
     */
    initNewUserData() {
      const userData = uni.getStorageSync('userData') || {
        zhNongZhi: 0,
        frozenZhNongZhi: 100,
        frozenDetails: [{
          amount: 100,
          source: 'newbie',
          platform: '',
          createdAt: Date.now(),
          expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 1天后解冻
          status: 'frozen'
        }],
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
      }
      uni.setStorageSync('userData', userData)
    },
    
    /**
     * 选择玩法模式
     * @param {string} mode - 模式类型：'farm' 农场模式 / 'task' 任务模式
     */
    chooseMode(mode) {
      uni.setStorageSync('playMode', mode)
      this.goToHome()
    },
    
    /**
     * 跳转到首页
     */
    goToHome() {
      uni.switchTab({
        url: '/pages/index/index'
      })
    }
  }
}
</script>

<style lang="scss">
/**
 * 登录页面样式
 */
.login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f6f0 0%, #e8f0e8 50%, #d4e8d4 100%);
  position: relative;
  overflow: hidden;
}

/**
 * 背景装饰层
 */
.login-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
}

.bg-circle {
  position: absolute;
  border-radius: 50%;
  opacity: 0.25;
}

.bg-circle-1 {
  width: 300rpx;
  height: 300rpx;
  background: #3f6839;
  top: -100rpx;
  left: -100rpx;
}

.bg-circle-2 {
  width: 200rpx;
  height: 200rpx;
  background: #7d562d;
  top: 200rpx;
  right: -50rpx;
}

.bg-circle-3 {
  width: 250rpx;
  height: 250rpx;
  background: #9bc59b;
  bottom: 100rpx;
  left: 50rpx;
}

/**
 * 登录内容区
 */
.login-content {
  position: relative;
  z-index: 1;
  padding: 120rpx 40rpx 80rpx;
}

/**
 * Logo区域
 */
.logo-section {
  text-align: center;
  margin-bottom: 100rpx;
}

.logo-icon {
  font-size: 120rpx;
  margin-bottom: 20rpx;
}

.app-name {
  display: block;
  font-size: 48rpx;
  font-weight: bold;
  color: #3f6839;
  margin-bottom: 10rpx;
}

.app-slogan {
  font-size: 26rpx;
  color: #6b8a6b;
}

/**
 * 登录表单
 */
.login-form {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 30rpx;
  padding: 60rpx 40rpx;
  box-shadow: 0 10rpx 40rpx rgba(63, 104, 57, 0.1);
}

.login-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
  border-radius: 50rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  
  &:active {
    opacity: 0.9;
    transform: scale(0.98);
  }
}

.btn-icon {
  font-size: 40rpx;
  margin-right: 15rpx;
}

.btn-text {
  font-size: 32rpx;
  color: #fff;
  font-weight: bold;
}

.login-hint {
  text-align: center;
  font-size: 24rpx;
  color: #999;
}

.link {
  color: #3f6839;
}

/**
 * 特色功能展示
 */
.features {
  display: flex;
  justify-content: space-around;
  margin-top: 80rpx;
}

.feature-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.feature-icon {
  font-size: 50rpx;
  margin-bottom: 10rpx;
}

.feature-text {
  font-size: 24rpx;
  color: #666;
}

/**
 * 模式选择弹窗
 */
.guide-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 40rpx;
  animation: fadeIn 0.3s ease forwards;
}

@keyframes fadeIn {
  from {
    background: rgba(0, 0, 0, 0);
  }
  to {
    background: rgba(0, 0, 0, 0.6);
  }
}

.guide-content {
  background: #fff;
  border-radius: 30rpx;
  width: 100%;
  max-width: 600rpx;
  overflow: hidden;
  opacity: 0;
  transform: scale(0.9) translateY(40rpx);
  animation: popIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
}

@keyframes popIn {
  0% {
    opacity: 0;
    transform: scale(0.9) translateY(40rpx);
  }
  100% {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

.option-card {
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  border: 2rpx solid #eee;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
    transition: left 0.5s;
  }
  
  &:active {
    transform: scale(0.96);
    
    &::before {
      left: 100%;
    }
  }
}

.guide-header {
  background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
  padding: 40rpx;
  text-align: center;
}

.guide-title {
  display: block;
  font-size: 36rpx;
  color: #fff;
  font-weight: bold;
  margin-bottom: 10rpx;
}

.guide-subtitle {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.8);
}

.guide-options {
  padding: 40rpx;
}

.option-card {
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
  border: 2rpx solid #eee;
  transition: all 0.3s;
  
  &:active {
    transform: scale(0.98);
  }
}

.farm-option {
  background: linear-gradient(135deg, #f0f8f0 0%, #e0f0e0 100%);
  border-color: rgba(63, 104, 57, 0.3);
}

.task-option {
  background: linear-gradient(135deg, #fff8f0 0%, #ffe8d0 100%);
  border-color: rgba(125, 86, 45, 0.3);
}

.option-icon {
  font-size: 60rpx;
  margin-bottom: 15rpx;
}

.option-title {
  display: block;
  font-size: 32rpx;
  font-weight: bold;
  margin-bottom: 10rpx;
  color: #333;
}

.option-desc {
  display: block;
  font-size: 24rpx;
  color: #666;
  margin-bottom: 15rpx;
}

.option-benefit {
  display: inline-block;
  background: rgba(63, 104, 57, 0.1);
  padding: 8rpx 20rpx;
  border-radius: 20rpx;
  
  text {
    font-size: 22rpx;
    color: #3f6839;
  }
}

.newbie-gift {
  background: linear-gradient(135deg, #fff8e0 0%, #fff0c0 100%);
  padding: 30rpx;
  text-align: center;
  border-top: 1rpx solid #ffe0a0;
}

.gift-icon {
  font-size: 36rpx;
  margin-right: 10rpx;
}

.gift-text {
  font-size: 26rpx;
  color: #7d562d;
  font-weight: bold;
}

.gift-hint {
  display: block;
  font-size: 22rpx;
  color: #999;
  margin-top: 5rpx;
}
</style>