<template>
  <view class="mine-container page-fade-in">
    <!-- 顶部用户信息区域 -->
    <view class="mine-header">
      <view class="header-content">
        <view class="user-card">
          <view class="avatar-wrapper">
            <view class="avatar" @click="changeAvatar">
              <text>👤</text>
            </view>
            <view class="level-badge">Lv.{{ userInfo.level || 1 }}</view>
          </view>
          <view class="user-info">
            <text class="nickname">{{ userInfo.nickname || '农场玩家' }}</text>
            <view v-if="userInfo.isVip" class="vip-tag">
              <text>VIP</text>
            </view>
          </view>
        </view>

        <view class="stats-card">
          <view class="stat-item" @click="goToAsset">
            <text class="stat-value">{{ userData.zhNongZhi || 0 }}</text>
            <text class="stat-label">助农值</text>
          </view>
          <view class="stat-divider"></view>
          <view class="stat-item">
            <text class="stat-value">{{ userData.gold || 0 }}</text>
            <text class="stat-label">金币</text>
          </view>
          <view class="stat-divider"></view>
          <view class="stat-item" @click="goToInvite">
            <text class="stat-value">{{ userData.inviteCount || 0 }}</text>
            <text class="stat-label">邀请</text>
          </view>
        </view>
      </view>
    </view>

    <scroll-view class="mine-content" scroll-y>
      <!-- 快捷入口 -->
      <view class="quick-actions">
        <view class="action-item" @click="goToInvite">
          <view class="action-icon-wrap"><text class="action-icon">🎁</text></view>
          <text class="action-name">邀请好友</text>
        </view>
        <view class="action-item" @click="goToAsset">
          <view class="action-icon-wrap"><text class="action-icon">💰</text></view>
          <text class="action-name">我的资产</text>
        </view>
        <view class="action-item" @click="goToPay">
          <view class="action-icon-wrap"><text class="action-icon">💳</text></view>
          <text class="action-name">生活缴费</text>
        </view>
        <view class="action-item" @click="goToShop">
          <view class="action-icon-wrap"><text class="action-icon">🛒</text></view>
          <text class="action-name">商城兑换</text>
        </view>
      </view>

      <!-- 菜单 -->
      <view class="menu-section">
        <view class="menu-item" @click="goToHistory">
          <view class="menu-icon-wrap"><text class="menu-icon">📋</text></view>
          <text class="menu-text">兑换记录</text>
          <text class="menu-arrow">›</text>
        </view>
        <view class="menu-item" @click="goToSettings">
          <view class="menu-icon-wrap"><text class="menu-icon">⚙️</text></view>
          <text class="menu-text">设置</text>
          <text class="menu-arrow">›</text>
        </view>
        <view class="menu-item" @click="goToHelp">
          <view class="menu-icon-wrap"><text class="menu-icon">❓</text></view>
          <text class="menu-text">帮助与反馈</text>
          <text class="menu-arrow">›</text>
        </view>
        <view class="menu-item" @click="goToAbout">
          <view class="menu-icon-wrap"><text class="menu-icon">ℹ️</text></view>
          <text class="menu-text">关于我们</text>
          <text class="menu-arrow">›</text>
        </view>
      </view>

      <!-- 邀请推广 -->
      <view class="invite-card" @click="goToInvite">
        <view class="invite-header">
          <text class="invite-icon">🎁</text>
          <view class="invite-info">
            <text class="invite-title">邀请好友赚分成</text>
            <text class="invite-desc">好友看广告，你拿5%分成，永久有效</text>
          </view>
        </view>
        <view class="invite-btn">
          <text>立即邀请</text>
        </view>
      </view>

      <!-- 平台规则 -->
      <view class="rules-section">
        <text class="rules-title">📜 平台规则</text>
        <view class="rules-list">
          <text class="rule">1. 120助农值 = 1元人民币</text>
          <text class="rule">2. 每日最多兑换100元，每月最多500元</text>
          <text class="rule">3. 任务助农值按广告平台对账期冻结</text>
          <text class="rule">4. 偷来的作物只能兑换实物，不能兑换助农值</text>
        </view>
      </view>

      <!-- 退出登录 -->
      <view class="logout-btn" @click="handleLogout">
        <text>退出登录</text>
      </view>

      <view class="bottom-space"></view>
    </scroll-view>
  </view>
</template>

<script>
import { getUserData } from '@/utils/index.js'

export default {
  data() {
    return {
      userInfo: {},
      userData: {}
    }
  },

  onLoad() {
    this.loadData()
  },

  onShow() {
    this.loadData()
  },

  methods: {
    loadData() {
      const user = uni.getStorageSync('userInfo')
      if (user) {
        this.userInfo = user
      } else {
        this.userInfo = { nickname: '农场玩家', level: 1, isVip: false }
      }
      this.userData = getUserData()
    },

    changeAvatar() {
      uni.showToast({ title: '头像功能开发中', icon: 'none' })
    },

    goToInvite() {
      uni.navigateTo({ url: '/pages/invite/invite' })
    },

    goToAsset() {
      uni.switchTab({ url: '/pages/asset/asset' })
    },

    goToPay() {
      uni.navigateTo({ url: '/pages/pay/pay' })
    },

    goToShop() {
      uni.showToast({ title: '商城开发中', icon: 'none' })
    },

    goToHistory() {
      uni.showToast({ title: '记录开发中', icon: 'none' })
    },

    goToSettings() {
      uni.showToast({ title: '设置开发中', icon: 'none' })
    },

    goToHelp() {
      uni.showToast({ title: '帮助开发中', icon: 'none' })
    },

    goToAbout() {
      uni.showToast({ title: '关于开发中', icon: 'none' })
    },

    handleLogout() {
      uni.showModal({
        title: '确认退出',
        content: '确定要退出登录吗？',
        success: (res) => {
          if (res.confirm) {
            uni.setStorageSync('isLoggedIn', false)
            uni.setStorageSync('userInfo', null)
            uni.reLaunch({ url: '/pages/login/login' })
          }
        }
      })
    }
  }
}
</script>

<style lang="scss">
.mine-container {
  min-height: 100vh;
  background: #f9faf3;
  padding-bottom: 120rpx;
}

.mine-header {
  background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
  padding: 60rpx 30rpx 40rpx;
}

.header-content {
  position: relative;
  z-index: 1;
}

.user-card {
  display: flex;
  align-items: center;
  margin-bottom: 28rpx;
}

.avatar-wrapper {
  position: relative;
  margin-right: 24rpx;
}

.avatar {
  width: 104rpx;
  height: 104rpx;
  background: rgba(255, 255, 255, 0.25);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 52rpx;
  border: 3rpx solid rgba(255, 255, 255, 0.3);
}

.level-badge {
  position: absolute;
  bottom: -6rpx;
  left: 50%;
  transform: translateX(-50%);
  background: linear-gradient(135deg, #ffd700 0%, #ffb74d 100%);
  padding: 4rpx 14rpx;
  border-radius: 20rpx;
  font-size: 20rpx;
  color: #5d4037;
  font-weight: bold;
  white-space: nowrap;
}

.user-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.nickname {
  font-size: 34rpx;
  color: #fff;
  font-weight: bold;
  margin-bottom: 8rpx;
}

.vip-tag {
  display: inline-flex;
  align-self: flex-start;
  background: linear-gradient(135deg, #ffd700 0%, #ffb74d 100%);
  padding: 4rpx 14rpx;
  border-radius: 14rpx;
  text { font-size: 20rpx; color: #5d4037; font-weight: bold; }
}

.stats-card {
  display: flex;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(10px);
  border-radius: 20rpx;
  padding: 28rpx;
}

.stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  &:active { opacity: 0.7; }
}

.stat-value {
  font-size: 36rpx;
  color: #fff;
  font-weight: bold;
  margin-bottom: 6rpx;
}

.stat-label {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.8);
}

.stat-divider {
  width: 2rpx;
  background: rgba(255, 255, 255, 0.2);
}

.mine-content {
  padding: 0 30rpx;
  margin-top: -20rpx;
  height: calc(100vh - 220rpx);
}

/* 快捷入口 */
.quick-actions {
  display: flex;
  background: #fff;
  border-radius: 24rpx;
  padding: 28rpx 16rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 8rpx 25rpx rgba(63, 104, 57, 0.08);
}

.action-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  &:active { opacity: 0.7; transform: scale(0.95); }
}

.action-icon-wrap {
  width: 72rpx;
  height: 72rpx;
  background: rgba(63, 104, 57, 0.06);
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 10rpx;
}

.action-icon {
  font-size: 38rpx;
}

.action-name {
  font-size: 24rpx;
  color: #333;
}

/* 菜单 */
.menu-section {
  background: #fff;
  border-radius: 20rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 26rpx 28rpx;
  &:not(:last-child) { border-bottom: 2rpx solid #f5f5f5; }
  &:active { background: #fafafa; }
}

.menu-icon-wrap {
  width: 52rpx;
  height: 52rpx;
  background: rgba(63, 104, 57, 0.06);
  border-radius: 14rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 18rpx;
}

.menu-icon { font-size: 28rpx; }
.menu-text { flex: 1; font-size: 28rpx; color: #333; }
.menu-arrow { font-size: 32rpx; color: #ccc; }

/* 邀请卡片 */
.invite-card {
  background: linear-gradient(135deg, #fff8e0 0%, #ffe8c0 100%);
  border-radius: 20rpx;
  padding: 28rpx;
  border: 2rpx solid rgba(125, 86, 45, 0.12);
  margin-bottom: 20rpx;
}

.invite-header {
  display: flex;
  align-items: center;
  margin-bottom: 24rpx;
}

.invite-icon {
  font-size: 44rpx;
  margin-right: 18rpx;
}

.invite-info { flex: 1; }
.invite-title { font-size: 30rpx; font-weight: bold; color: #333; display: block; margin-bottom: 4rpx; }
.invite-desc { font-size: 22rpx; color: #666; }

.invite-btn {
  background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
  border-radius: 30rpx;
  padding: 20rpx;
  text-align: center;
  text { font-size: 28rpx; color: #fff; font-weight: bold; }
  &:active { opacity: 0.9; transform: scale(0.98); }
}

/* 平台规则 */
.rules-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.04);
}

.rules-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  display: block;
  margin-bottom: 14rpx;
}

.rules-list { display: flex; flex-direction: column; gap: 10rpx; }

.rule {
  font-size: 24rpx;
  color: #666;
  line-height: 1.6;
}

/* 退出 */
.logout-btn {
  background: #f5f5f5;
  border-radius: 30rpx;
  padding: 26rpx;
  text-align: center;
  text { font-size: 28rpx; color: #666; }
  &:active { background: #eee; }
}

.bottom-space { height: 40rpx; }
</style>
