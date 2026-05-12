<template>
  <!-- 首页容器 -->
  <view class="home-container">
    <!-- 顶部导航栏 -->
    <view class="top-app-bar">
      <view class="app-bar-content">
        <view class="nav-btn" @click="handleMenuClick">
          <text class="nav-icon">☰</text>
        </view>
        <text class="app-title">乐耕有道农场</text>
        <view class="nav-btn" @click="handleNotificationClick">
          <text class="nav-icon">🔔</text>
        </view>
      </view>
    </view>

    <!-- 主内容区 -->
    <scroll-view class="main-content" scroll-y :show-scrollbar="false">
      <!-- Hero Banner区域 -->
      <view class="hero-section">
        <view class="hero-bg">
          <image class="hero-image" src="/static/images/hero.jpg" mode="aspectFill" />
          <view class="hero-overlay"></view>
        </view>
        <view class="hero-content">
          <text class="hero-title">乐耕有道农场</text>
          <text class="hero-subtitle">一份耕耘一份收获</text>
          <text class="hero-desc">收获真实快递送货到家</text>
        </view>
        <view class="hero-action" @click="goToFarm">
          <text>立即进入农场</text>
          <text class="action-arrow">→</text>
        </view>
        <view class="scroll-hint">
          <text class="hint-icon">⬇️</text>
        </view>
      </view>

      <!-- 简单三步区域 -->
      <view class="section">
        <view class="bento-card">
          <view class="bento-header">
            <view class="bento-title-wrap">
              <text class="bento-title">简单三步</text>
              <text class="bento-subtitle">轻松享受纯天然美味</text>
            </view>
            <view class="bento-action" @click="goToFarm">
              <text>立即进入</text>
              <text class="action-chevron">›</text>
            </view>
          </view>
          <view class="steps-grid">
            <view class="step-item">
              <view class="step-icon-wrap step-icon-1">
                <text class="step-icon">🌱</text>
              </view>
              <text class="step-label">在线种植</text>
            </view>
            <view class="step-item">
              <view class="step-icon-wrap step-icon-2">
                <text class="step-icon">⏰</text>
              </view>
              <text class="step-label">精心培育</text>
            </view>
            <view class="step-item">
              <view class="step-icon-wrap step-icon-3">
                <text class="step-icon">📦</text>
              </view>
              <text class="step-label">快递到家</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 限时兑换区域 -->
      <view class="section">
        <view class="flash-header">
          <view class="flash-title-wrap">
            <text class="flash-icon">⚡</text>
            <text class="flash-title">限时兑换</text>
          </view>
          <view class="flash-timer">
            <text class="timer-text">{{ countdown }}</text>
          </view>
        </view>
        <view class="products-grid">
          <view class="product-card" @click="goToExchange('carrot')">
            <view class="product-image-wrap">
              <image class="product-image" src="/static/images/carrot.jpg" mode="aspectFill" />
              <view class="product-tag tag-primary">精选有机</view>
            </view>
            <view class="product-info">
              <text class="product-name">高山有机胡萝卜</text>
              <view class="product-price">
                <text class="price-icon">💎</text>
                <text class="price-value">1200</text>
                <text class="price-unit">积分</text>
              </view>
              <text class="product-original">需种植30天</text>
            </view>
          </view>
          <view class="product-card" @click="goToExchange('egg')">
            <view class="product-image-wrap">
              <image class="product-image" src="/static/images/egg.jpg" mode="aspectFill" />
              <view class="product-tag tag-secondary">每日鲜供</view>
            </view>
            <view class="product-info">
              <text class="product-name">土家散养鲜鸡蛋</text>
              <view class="product-price">
                <text class="price-icon">💎</text>
                <text class="price-value">2800</text>
                <text class="price-unit">积分</text>
              </view>
              <text class="product-original">需投喂45天</text>
            </view>
          </view>
        </view>
      </view>

      <!-- CTA区域 -->
      <view class="section">
        <view class="cta-card" @click="goToAdopt">
          <view class="cta-bg">
            <image class="cta-image" src="/static/images/cta.jpg" mode="aspectFill" />
            <view class="cta-overlay"></view>
          </view>
          <view class="cta-content">
            <text class="cta-title">开启您的庄园生活</text>
            <text class="cta-desc">领养土地，即刻开始耕种</text>
            <view class="cta-btn">
              <text>立即参与</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 底部占位 -->
      <view class="bottom-space"></view>
    </scroll-view>
  </view>
</template>

<script>
/**
 * 首页组件
 * 功能：展示农场游戏入口、限时兑换商品、引导用户参与
 */
export default {
  /**
   * 组件数据
   */
  data() {
    return {
      // 倒计时时间
      countdown: '12:00:00',
      // 倒计时定时器
      timer: null
    }
  },

  /**
   * 页面加载时触发
   */
  onLoad() {
    this.startCountdown()
  },

  /**
   * 页面卸载时清理定时器
   */
  onUnload() {
    if (this.timer) {
      clearInterval(this.timer)
    }
  },

  /**
   * 方法集合
   */
  methods: {
    /**
     * 启动倒计时
     */
    startCountdown() {
      let hours = 12
      let minutes = 0
      let seconds = 0

      this.timer = setInterval(() => {
        if (seconds > 0) {
          seconds--
        } else if (minutes > 0) {
          minutes--
          seconds = 59
        } else if (hours > 0) {
          hours--
          minutes = 59
          seconds = 59
        }

        const h = hours.toString().padStart(2, '0')
        const m = minutes.toString().padStart(2, '0')
        const s = seconds.toString().padStart(2, '0')

        this.countdown = `${h}:${m}:${s}`
      }, 1000)
    },

    /**
     * 处理菜单按钮点击
     */
    handleMenuClick() {
      uni.showToast({
        title: '菜单功能开发中',
        icon: 'none'
      })
    },

    /**
     * 处理通知按钮点击
     */
    handleNotificationClick() {
      uni.showToast({
        title: '暂无新通知',
        icon: 'none'
      })
    },

    /**
     * 跳转到农场页面
     */
    goToFarm() {
      uni.switchTab({
        url: '/pages/farm/farm'
      })
    },

    /**
     * 跳转到商品兑换页面
     */
    goToExchange(productId) {
      uni.showToast({
        title: `兑换${productId}功能开发中`,
        icon: 'none'
      })
    },

    /**
     * 跳转到领养土地页面
     */
    goToAdopt() {
      uni.showToast({
        title: '领养功能开发中',
        icon: 'none'
      })
    },

    /**
     * 切换Tab页面
     */
    switchTab(page) {
      if (page === 'index') return
      uni.switchTab({
        url: `/pages/${page}/${page}`
      })
    }
  }
}
</script>

<style lang="scss">
/**
 * 首页样式
 */
.home-container {
  min-height: 100vh;
  background: #f9faf3;
}

/**
 * 顶部导航栏
 */
.top-app-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background: rgba(249, 250, 243, 0.9);
  backdrop-filter: blur(12px);
  padding-top: var(--status-bar-height, 44px);
}

.app-bar-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 88rpx;
  padding: 0 40rpx;
}

.nav-btn {
  width: 64rpx;
  height: 64rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:active {
    transform: scale(0.96);
  }
}

.nav-icon {
  font-size: 40rpx;
  color: #1a1c18;
}

.app-title {
  font-size: 34rpx;
  font-weight: 700;
  color: #3f6839;
}

/**
 * 主内容区
 */
.main-content {
  height: 100vh;
  padding-top: calc(var(--status-bar-height, 44px) + 88rpx);
}

/**
 * Hero Banner区域
 */
.hero-section {
  position: relative;
  height: 795rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.hero-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(180deg, #e8f0e8 0%, #d4e8d4 50%, #c0efb3 100%);
}

.hero-image {
  width: 100%;
  height: 100%;
}

.hero-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(to bottom, rgba(249, 250, 243, 0.2) 0%, transparent 50%, rgba(249, 250, 243, 0.6) 100%);
}

.hero-content {
  position: relative;
  z-index: 1;
  text-align: center;
  padding: 0 40rpx;
}

.hero-title {
  display: block;
  font-size: 60rpx;
  font-weight: 700;
  color: #3f6839;
  line-height: 76rpx;
  letter-spacing: -1rpx;
  text-shadow: 0 4rpx 8rpx rgba(0, 0, 0, 0.1);
  margin-bottom: 8rpx;
}

.hero-subtitle {
  display: block;
  font-size: 36rpx;
  font-weight: 600;
  color: #42493f;
  line-height: 48rpx;
  margin-bottom: 8rpx;
}

.hero-desc {
  font-size: 32rpx;
  color: rgba(66, 73, 63, 0.8);
  line-height: 48rpx;
}

.hero-action {
  position: absolute;
  bottom: 128rpx;
  right: 40rpx;
  display: flex;
  align-items: center;
  background: #99c78e;
  color: #2b5427;
  font-size: 30rpx;
  font-weight: 600;
  padding: 20rpx 32rpx;
  border-radius: 40rpx;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.1);
  
  &:active {
    transform: scale(0.95);
  }
}

.action-arrow {
  margin-left: 12rpx;
  font-size: 32rpx;
}

.scroll-hint {
  position: absolute;
  bottom: 32rpx;
  left: 50%;
  transform: translateX(-50%);
  animation: bounce 2s infinite;
  opacity: 0.4;
}

@keyframes bounce {
  0%, 100% {
    transform: translateX(-50%) translateY(0);
  }
  50% {
    transform: translateX(-50%) translateY(16rpx);
  }
}

.hint-icon {
  font-size: 48rpx;
}

/**
 * 通用区块间距
 */
.section {
  padding: 0 40rpx;
  margin-bottom: 48rpx;
}

/**
 * 三步引导卡片
 */
.bento-card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 32rpx;
  box-shadow: 0 8rpx 40rpx rgba(0, 0, 0, 0.04);
}

.bento-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 48rpx;
}

.bento-title-wrap {
  display: flex;
  flex-direction: column;
}

.bento-title {
  font-size: 44rpx;
  font-weight: 700;
  color: #3f6839;
  margin-bottom: 8rpx;
}

.bento-subtitle {
  font-size: 28rpx;
  color: #42493f;
}

.bento-action {
  display: flex;
  align-items: center;
  color: #3f6839;
  font-size: 24rpx;
  font-weight: 600;
  
  &:active {
    transform: scale(0.95);
  }
}

.action-chevron {
  font-size: 28rpx;
  margin-left: 4rpx;
}

.steps-grid {
  display: flex;
  justify-content: space-around;
}

.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.step-icon-wrap {
  width: 128rpx;
  height: 128rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8rpx;
}

.step-icon-1 {
  background: rgba(192, 239, 179, 0.3);
}

.step-icon-2 {
  background: rgba(255, 220, 189, 0.3);
}

.step-icon-3 {
  background: rgba(153, 199, 142, 0.3);
}

.step-icon {
  font-size: 56rpx;
}

.step-label {
  font-size: 24rpx;
  font-weight: 600;
  color: #1a1c18;
}

/**
 * 限时兑换区域
 */
.flash-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.flash-title-wrap {
  display: flex;
  align-items: center;
}

.flash-icon {
  font-size: 36rpx;
  margin-right: 12rpx;
  color: #ba1a1a;
}

.flash-title {
  font-size: 44rpx;
  font-weight: 700;
  color: #1a1c18;
}

.flash-timer {
  background: #ffdad6;
  padding: 8rpx 16rpx;
  border-radius: 8rpx;
}

.timer-text {
  font-size: 24rpx;
  font-weight: 600;
  color: #93000a;
}

.products-grid {
  display: flex;
  gap: 32rpx;
}

.product-card {
  flex: 1;
  background: #ffffff;
  border-radius: 24rpx;
  overflow: hidden;
  box-shadow: 0 8rpx 40rpx rgba(0, 0, 0, 0.04);
  
  &:active {
    transform: scale(0.98);
  }
}

.product-image-wrap {
  position: relative;
  width: 100%;
  padding-bottom: 100%;
  background: linear-gradient(135deg, #f3f4ed 0%, #e8e9e2 100%);
}

.product-image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.product-tag {
  position: absolute;
  top: 12rpx;
  left: 12rpx;
  padding: 4rpx 16rpx;
  border-radius: 20rpx;
  backdrop-filter: blur(4px);
}

.tag-primary {
  background: rgba(63, 104, 57, 0.8);
  color: #ffffff;
}

.tag-secondary {
  background: rgba(125, 86, 45, 0.8);
  color: #ffffff;
}

.product-info {
  padding: 24rpx;
}

.product-name {
  display: block;
  font-size: 30rpx;
  font-weight: 600;
  color: #1a1c18;
  margin-bottom: 12rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-price {
  display: flex;
  align-items: center;
}

.price-icon {
  font-size: 24rpx;
  margin-right: 4rpx;
}

.price-value {
  font-size: 36rpx;
  font-weight: 700;
  color: #3f6839;
}

.price-unit {
  font-size: 24rpx;
  font-weight: 600;
  color: #3f6839;
  margin-left: 4rpx;
}

.product-original {
  display: block;
  font-size: 20rpx;
  color: #72796e;
  margin-top: 4rpx;
  text-decoration: line-through;
}

/**
 * CTA区域
 */
.cta-card {
  position: relative;
  height: 256rpx;
  border-radius: 32rpx;
  overflow: hidden;
  box-shadow: 0 16rpx 48rpx rgba(0, 0, 0, 0.1);
  
  &:active {
    transform: scale(0.98);
  }
}

.cta-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
}

.cta-image {
  width: 100%;
  height: 100%;
}

.cta-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(63, 104, 57, 0.2);
  backdrop-filter: blur(4px);
}

.cta-content {
  position: relative;
  z-index: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 32rpx;
}

.cta-title {
  font-size: 44rpx;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 8rpx;
}

.cta-desc {
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 20rpx;
}

.cta-btn {
  align-self: flex-start;
  background: #ffffff;
  color: #3f6839;
  font-size: 24rpx;
  font-weight: 700;
  padding: 12rpx 32rpx;
  border-radius: 40rpx;
  
  &:active {
    opacity: 0.9;
  }
}

/**
 * 底部占位
 */
.bottom-space {
  height: 140rpx;
}
</style>
