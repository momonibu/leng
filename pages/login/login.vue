<template>
  <view class="login-container">
    <!-- 背景装饰 -->
    <view class="login-bg">
      <view class="bg-circle bg-circle-1"></view>
      <view class="bg-circle bg-circle-2"></view>
      <view class="bg-circle bg-circle-3"></view>
      <view class="bg-dots"></view>
    </view>

    <!-- 登录内容 -->
    <view class="login-content">
      <view class="logo-section">
        <view class="logo-icon">
          <text>🌱</text>
        </view>
        <text class="app-name">乐耕有道农场</text>
        <text class="app-slogan">玩游戏 · 助农 · 赚生活缴费</text>
      </view>

      <view class="login-form">
        <button class="login-btn wechat-btn" open-type="getPhoneNumber" @getphonenumber="handleWechatLogin">
          <text class="btn-icon">💬</text>
          <text class="btn-text">微信一键登录</text>
        </button>

        <view class="login-hint">
          <text>登录即代表同意</text>
          <text class="link" @click="showAgreement('user')">用户协议</text>
          <text>和</text>
          <text class="link" @click="showAgreement('privacy')">隐私政策</text>
        </view>
      </view>

      <!-- 特色功能 -->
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

    <!-- 加载骨架屏 -->
    <view v-if="isLoading" class="loading-overlay">
      <view class="loading-spinner"></view>
      <text class="loading-text">登录中...</text>
    </view>

    <!-- 模式选择弹窗 -->
    <view v-if="showGuide" class="guide-overlay" @click="showGuide = false">
      <view class="guide-content" @click.stop>
        <view class="guide-header">
          <text class="guide-title">欢迎加入乐耕有道农场</text>
          <text class="guide-subtitle">选择你的玩法模式</text>
        </view>

        <view class="guide-options">
          <view class="option-card farm-option" @click="chooseMode('farm')">
            <view class="option-top">
              <text class="option-icon">🌾</text>
              <view class="option-text">
                <text class="option-title">玩农场游戏</text>
                <text class="option-desc">种地产菜，兑换助农值交水电费</text>
              </view>
            </view>
            <view class="option-tag tag-farm">
              <text>轻松休闲</text>
            </view>
          </view>

          <view class="option-card task-option" @click="chooseMode('task')">
            <view class="option-top">
              <text class="option-icon">📺</text>
              <view class="option-text">
                <text class="option-title">做广告任务</text>
                <text class="option-desc">批量看广告，快速赚助农值</text>
              </view>
            </view>
            <view class="option-tag tag-task">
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
export default {
  data() {
    return {
      showGuide: false,
      hasShownGuide: false,
      isLoading: false
    }
  },

  onLoad() {
    this.checkLoginStatus()
  },

  methods: {
    checkLoginStatus() {
      const isLoggedIn = uni.getStorageSync('isLoggedIn')
      this.hasShownGuide = uni.getStorageSync('hasShownGuide')

      if (isLoggedIn && this.hasShownGuide) {
        this.goToHome()
      } else if (isLoggedIn && !this.hasShownGuide) {
        this.showGuide = true
      }
    },

    handleWechatLogin(e) {
      this.isLoading = true

      // 微信一键登录流程
      uni.login({
        provider: 'weixin',
        success: (loginRes) => {
          // 获取用户信息
          uni.getUserInfo({
            provider: 'weixin',
            success: (infoRes) => {
              this.doLogin(loginRes, infoRes)
            },
            fail: () => {
              // 有的基础库版本 getUserInfo 需要 button 授权
              // 降级为仅使用 login code
              this.doLogin(loginRes, { userInfo: { nickName: '农场玩家', avatarUrl: '' } })
            }
          })
        },
        fail: () => {
          // 开发环境降级
          this.doLogin({ code: 'dev_' + Date.now() }, { userInfo: { nickName: '农场玩家', avatarUrl: '' } })
          this.isLoading = false
        }
      })
    },

    doLogin(loginRes, infoRes) {
      const userInfo = {
        nickname: infoRes.userInfo.nickName || '农场玩家',
        avatar: infoRes.userInfo.avatarUrl || '',
        level: 1,
        exp: 0,
        isVip: false
      }

      uni.setStorageSync('isLoggedIn', true)
      uni.setStorageSync('userInfo', userInfo)
      uni.setStorageSync('loginCode', loginRes.code)

      this.isLoading = false

      if (!this.hasShownGuide) {
        this.showGuide = true
        uni.setStorageSync('hasShownGuide', true)
        this.initNewUserData()
      } else {
        this.goToHome()
      }
    },

    initNewUserData() {
      const hasData = uni.getStorageSync('userData')
      if (!hasData || !hasData.frozenDetails || hasData.frozenDetails.length === 0) {
        uni.setStorageSync('userData', {
          zhNongZhi: 0,
          frozenZhNongZhi: 100,
          frozenDetails: [{
            amount: 100,
            source: 'newbie',
            platform: '',
            createdAt: Date.now(),
            expiresAt: Date.now() + 24 * 60 * 60 * 1000,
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
        })
      }
    },

    chooseMode(mode) {
      uni.setStorageSync('playMode', mode)
      this.showGuide = false
      this.goToHome()
    },

    goToHome() {
      uni.switchTab({ url: '/pages/index/index' })
    },

    showAgreement(type) {
      const titles = { user: '用户服务协议', privacy: '隐私政策' }
      uni.showToast({ title: `${titles[type]}开发中`, icon: 'none' })
    }
  }
}
</script>

<style lang="scss">
.login-container {
  min-height: 100vh;
  background: linear-gradient(160deg, #f5f6f0 0%, #e8f0e8 50%, #d4e8d4 100%);
  position: relative;
  overflow: hidden;
}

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
}

.bg-circle-1 {
  width: 300rpx;
  height: 300rpx;
  background: radial-gradient(circle, rgba(63, 104, 57, 0.15), transparent 70%);
  top: -100rpx;
  left: -100rpx;
}

.bg-circle-2 {
  width: 200rpx;
  height: 200rpx;
  background: radial-gradient(circle, rgba(125, 86, 45, 0.1), transparent 70%);
  top: 180rpx;
  right: -60rpx;
}

.bg-circle-3 {
  width: 240rpx;
  height: 240rpx;
  background: radial-gradient(circle, rgba(153, 199, 142, 0.2), transparent 70%);
  bottom: 80rpx;
  left: 40rpx;
}

.bg-dots {
  position: absolute;
  top: 50rpx;
  right: 80rpx;
  width: 120rpx;
  height: 120rpx;
  background-image: radial-gradient(circle, rgba(63, 104, 57, 0.1) 2rpx, transparent 2rpx);
  background-size: 20rpx 20rpx;
}

.login-content {
  position: relative;
  z-index: 1;
  padding: 120rpx 40rpx 80rpx;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.logo-section {
  text-align: center;
  margin-bottom: 80rpx;
  margin-top: 40rpx;
}

.logo-icon {
  width: 160rpx;
  height: 160rpx;
  background: linear-gradient(135deg, rgba(63, 104, 57, 0.1) 0%, rgba(63, 104, 57, 0.05) 100%);
  border-radius: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24rpx;
  font-size: 80rpx;
}

.app-name {
  display: block;
  font-size: 44rpx;
  font-weight: bold;
  color: #3f6839;
  margin-bottom: 12rpx;
}

.app-slogan {
  font-size: 26rpx;
  color: #6b8a6b;
}

.login-form {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 32rpx;
  padding: 48rpx 36rpx;
  box-shadow: 0 12rpx 48rpx rgba(63, 104, 57, 0.08);
}

.login-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50rpx;
  padding: 28rpx;
  margin-bottom: 28rpx;
  border: none;
  &:active { opacity: 0.9; transform: scale(0.98); }
}

.wechat-btn {
  background: linear-gradient(135deg, #07c160 0%, #06ad56 100%);
}

.btn-icon {
  font-size: 36rpx;
  margin-right: 14rpx;
}

.btn-text {
  font-size: 32rpx;
  color: #fff;
  font-weight: bold;
}

.login-hint {
  text-align: center;
  font-size: 22rpx;
  color: #999;
}

.link {
  color: #3f6839;
  text-decoration: underline;
}

.features {
  display: flex;
  justify-content: space-around;
  margin-top: auto;
  padding-bottom: 40rpx;
}

.feature-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.feature-icon { font-size: 48rpx; margin-bottom: 10rpx; }
.feature-text { font-size: 24rpx; color: #666; }

/* 加载 */
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.loading-spinner {
  width: 64rpx;
  height: 64rpx;
  border: 4rpx solid rgba(255, 255, 255, 0.3);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-text {
  color: #fff;
  font-size: 28rpx;
  margin-top: 20rpx;
}

/* 模式选择弹窗 */
.guide-overlay {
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
  animation: fadeIn 0.25s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.guide-content {
  background: #fff;
  border-radius: 32rpx;
  width: 100%;
  max-width: 600rpx;
  overflow: hidden;
  animation: popUp 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes popUp {
  from { opacity: 0; transform: scale(0.9) translateY(30rpx); }
  to { opacity: 1; transform: scale(1) translateY(0); }
}

.guide-header {
  background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
  padding: 40rpx;
  text-align: center;
}

.guide-title {
  display: block;
  font-size: 34rpx;
  color: #fff;
  font-weight: bold;
  margin-bottom: 8rpx;
}

.guide-subtitle {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.8);
}

.guide-options {
  padding: 36rpx;
}

.option-card {
  border-radius: 20rpx;
  padding: 28rpx;
  margin-bottom: 18rpx;
  border: 2rpx solid #eee;
  transition: all 0.2s;
  &:active { transform: scale(0.97); }
}

.farm-option {
  background: linear-gradient(135deg, #f0f8f0 0%, #e0f0e0 100%);
  border-color: rgba(63, 104, 57, 0.2);
}

.task-option {
  background: linear-gradient(135deg, #fff8f0 0%, #ffe8d0 100%);
  border-color: rgba(125, 86, 45, 0.2);
}

.option-top { display: flex; align-items: center; margin-bottom: 14rpx; }
.option-icon { font-size: 52rpx; margin-right: 18rpx; }
.option-text { flex: 1; }
.option-title { display: block; font-size: 30rpx; font-weight: bold; color: #333; margin-bottom: 4rpx; }
.option-desc { font-size: 22rpx; color: #666; }

.option-tag {
  display: inline-block;
  padding: 6rpx 16rpx;
  border-radius: 16rpx;
  text { font-size: 20rpx; }
  &.tag-farm { background: rgba(63, 104, 57, 0.1); text { color: #3f6839; } }
  &.tag-task { background: rgba(125, 86, 45, 0.1); text { color: #7d562d; } }
}

.newbie-gift {
  background: linear-gradient(135deg, #fff8e0 0%, #fff0c0 100%);
  padding: 28rpx;
  text-align: center;
  border-top: 1rpx solid #ffe0a0;
}

.gift-icon { font-size: 32rpx; margin-right: 8rpx; }
.gift-text { font-size: 26rpx; color: #7d562d; font-weight: bold; }
.gift-hint { display: block; font-size: 20rpx; color: #999; margin-top: 6rpx; }
</style>
