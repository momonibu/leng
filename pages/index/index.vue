<template>
  <view class="home-container page-fade-in">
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

    <scroll-view class="main-content" scroll-y :show-scrollbar="false" refresher-enabled @refresherrefresh="onRefresh" :refresher-triggered="refreshing">
      <!-- Hero Banner区域 -->
      <view class="hero-section">
        <view class="hero-bg">
          <image class="hero-image" src="/static/images/hero-farm.jpg" mode="aspectFill" />
        </view>
        <view class="hero-overlay"></view>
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
          <text class="hint-arrow">⌄</text>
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

      <!-- 限时兑换区域 - 纯 CSS 渐变产品卡 -->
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
            <view class="product-image-wrap carrot-bg">
              <text class="product-emoji">🥕</text>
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
            <view class="product-image-wrap egg-bg">
              <text class="product-emoji">🥚</text>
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

      <!-- CTA区域 - 纯 CSS 渐变 -->
      <view class="section">
        <view class="cta-card" @click="goToAdopt">
          <view class="cta-bg">
            <view class="cta-decoration">
              <text class="cta-deco-icon">🌾</text>
            </view>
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

      <view class="bottom-space"></view>
    </scroll-view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      countdown: '12:00:00',
      timer: null,
      refreshing: false
    }
  },

  onLoad() {
    this.startCountdown()
  },

  onUnload() {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
  },

  methods: {
    startCountdown() {
      // 距离今日结束的倒计时
      const updateCountdown = () => {
        const now = new Date()
        const endOfDay = new Date(now)
        endOfDay.setHours(24, 0, 0, 0)
        const diff = endOfDay - now
        const h = Math.floor(diff / 3600000)
        const m = Math.floor((diff % 3600000) / 60000)
        const s = Math.floor((diff % 60000) / 1000)
        this.countdown = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
      }
      updateCountdown()
      this.timer = setInterval(updateCountdown, 1000)
    },

    onRefresh() {
      this.refreshing = true
      setTimeout(() => {
        this.refreshing = false
        uni.showToast({ title: '已刷新', icon: 'none' })
      }, 800)
    },

    handleMenuClick() {
      uni.showToast({ title: '菜单功能开发中', icon: 'none' })
    },

    handleNotificationClick() {
      uni.showToast({ title: '暂无新通知', icon: 'none' })
    },

    goToFarm() {
      uni.switchTab({ url: '/pages/farm/farm' })
    },

    goToExchange() {
      uni.showToast({ title: '兑换功能开发中', icon: 'none' })
    },

    goToAdopt() {
      uni.switchTab({ url: '/pages/farm/farm' })
    }
  }
}
</script>

<style lang="scss">
.home-container {
  min-height: 100vh;
  background: #f9faf3;
}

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
  &:active { transform: scale(0.96); }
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

.main-content {
  height: 100vh;
  padding-top: calc(var(--status-bar-height, 44px) + 88rpx);
}

/* Hero Banner */
.hero-section {
  position: relative;
  height: 750rpx;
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
  background: linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.05) 60%, rgba(0,0,0,0.25) 100%);
}

.hero-content {
  position: relative;
  z-index: 1;
  text-align: center;
  padding: 0 40rpx;
}

.hero-title {
  display: block;
  font-size: 56rpx;
  font-weight: 700;
  color: #3f6839;
  line-height: 72rpx;
  letter-spacing: -1rpx;
  text-shadow: 0 4rpx 8rpx rgba(0, 0, 0, 0.08);
  margin-bottom: 8rpx;
}

.hero-subtitle {
  display: block;
  font-size: 32rpx;
  font-weight: 600;
  color: #42493f;
  line-height: 44rpx;
  margin-bottom: 8rpx;
}

.hero-desc {
  font-size: 28rpx;
  color: rgba(66, 73, 63, 0.7);
  line-height: 40rpx;
}

.hero-action {
  position: absolute;
  bottom: 100rpx;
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
  z-index: 2;
  animation: heroBtnPulse 2s ease-in-out infinite;
  &:active { transform: scale(0.95); }
}

@keyframes heroBtnPulse {
  0%, 100% { box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.1); }
  50% { box-shadow: 0 12rpx 32rpx rgba(63, 104, 57, 0.25); }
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
  z-index: 1;
}

.hint-arrow {
  font-size: 48rpx;
  color: rgba(63, 104, 57, 0.3);
  font-weight: bold;
}

@keyframes bounce {
  0%, 100% { transform: translateX(-50%) translateY(0); }
  50% { transform: translateX(-50%) translateY(16rpx); }
}

/* 区块 */
.section {
  padding: 0 40rpx;
  margin-bottom: 32rpx;
}

/* 三步引导 */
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
  margin-bottom: 36rpx;
}

.bento-title-wrap {
  display: flex;
  flex-direction: column;
}

.bento-title {
  font-size: 40rpx;
  font-weight: 700;
  color: #3f6839;
  margin-bottom: 8rpx;
}

.bento-subtitle {
  font-size: 26rpx;
  color: #42493f;
}

.bento-action {
  display: flex;
  align-items: center;
  color: #3f6839;
  font-size: 26rpx;
  font-weight: 600;
  &:active { transform: scale(0.95); }
}

.action-chevron {
  font-size: 32rpx;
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
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12rpx;
}

.step-icon-1 { background: rgba(192, 239, 179, 0.3); }
.step-icon-2 { background: rgba(255, 220, 189, 0.3); }
.step-icon-3 { background: rgba(153, 199, 142, 0.3); }

.step-icon { font-size: 52rpx; }

.step-label {
  font-size: 26rpx;
  font-weight: 600;
  color: #1a1c18;
}

/* 限时兑换 */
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
  font-size: 40rpx;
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
  gap: 24rpx;
}

.product-card {
  flex: 1;
  background: #ffffff;
  border-radius: 24rpx;
  overflow: hidden;
  box-shadow: 0 8rpx 40rpx rgba(0, 0, 0, 0.04);
  &:active { transform: scale(0.98); }
}

.product-image-wrap {
  position: relative;
  width: 100%;
  padding-bottom: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  &.carrot-bg {
    background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 50%, #ffcc80 100%);
  }
  &.egg-bg {
    background: linear-gradient(135deg, #fff8e1 0%, #ffecb3 50%, #ffe082 100%);
  }
}

.product-emoji {
  font-size: 80rpx;
}

.product-tag {
  position: absolute;
  top: 12rpx;
  left: 12rpx;
  padding: 4rpx 16rpx;
  border-radius: 20rpx;
  font-size: 20rpx;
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
  font-size: 28rpx;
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

.price-icon { font-size: 24rpx; margin-right: 4rpx; }

.price-value {
  font-size: 32rpx;
  font-weight: 700;
  color: #3f6839;
}

.price-unit {
  font-size: 22rpx;
  font-weight: 600;
  color: #3f6839;
  margin-left: 4rpx;
}

.product-original {
  display: block;
  font-size: 20rpx;
  color: #72796e;
  margin-top: 4rpx;
}

/* CTA */
.cta-card {
  position: relative;
  height: 280rpx;
  border-radius: 32rpx;
  overflow: hidden;
  box-shadow: 0 16rpx 48rpx rgba(0, 0, 0, 0.08);
  &:active { transform: scale(0.98); }
}

.cta-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, #2e7d32 0%, #43a047 30%, #66bb6a 60%, #81c784 100%);
}

.cta-decoration {
  position: absolute;
  right: 20rpx;
  top: 20rpx;
  opacity: 0.3;
}

.cta-deco-icon {
  font-size: 120rpx;
}

.cta-content {
  position: relative;
  z-index: 1;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 40rpx;
}

.cta-title {
  font-size: 40rpx;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 8rpx;
}

.cta-desc {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.85);
  margin-bottom: 24rpx;
}

.cta-btn {
  align-self: flex-start;
  background: #ffffff;
  color: #3f6839;
  font-size: 26rpx;
  font-weight: 700;
  padding: 14rpx 36rpx;
  border-radius: 40rpx;
  &:active { opacity: 0.9; }
}

.bottom-space {
  height: 140rpx;
}
</style>
