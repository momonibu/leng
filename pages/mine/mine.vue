<template>
  <!-- 我的页面容器 -->
  <view class="mine-container">
    <!-- 顶部用户信息区域 -->
    <view class="mine-header">
      <view class="header-bg"></view>
      <view class="header-content">
        <!-- 用户卡片 -->
        <view class="user-card">
          <view class="avatar-wrapper">
            <view class="avatar">
              <text>👤</text>
            </view>
            <view class="level-badge">Lv.{{ userInfo.level }}</view>
          </view>
          <view class="user-info">
            <text class="nickname">{{ userInfo.nickname }}</text>
            <view v-if="userInfo.isVip" class="vip-tag">
              <text>VIP</text>
            </view>
          </view>
          <view class="edit-btn">
            <text>编辑</text>
          </view>
        </view>
        
        <!-- 统计数据 -->
        <view class="stats-card">
          <view class="stat-item" @click="goToAsset">
            <text class="stat-value">{{ userData.zhNongZhi }}</text>
            <text class="stat-label">助农值</text>
          </view>
          <view class="stat-divider"></view>
          <view class="stat-item">
            <text class="stat-value">{{ userData.gold }}</text>
            <text class="stat-label">金币</text>
          </view>
          <view class="stat-divider"></view>
          <view class="stat-item" @click="goToInvite">
            <text class="stat-value">{{ userData.inviteCount }}</text>
            <text class="stat-label">邀请</text>
          </view>
        </view>
      </view>
    </view>

    <view class="mine-content">
      <view class="quick-actions">
        <view class="action-item" @click="goToInvite">
          <text class="action-icon">🎁</text>
          <text class="action-name">邀请好友</text>
        </view>
        <view class="action-item" @click="goToAsset">
          <text class="action-icon">💰</text>
          <text class="action-name">我的资产</text>
        </view>
        <view class="action-item" @click="goToPay">
          <text class="action-icon">💳</text>
          <text class="action-name">生活缴费</text>
        </view>
        <view class="action-item" @click="goToShop">
          <text class="action-icon">🛒</text>
          <text class="action-name">商城兑换</text>
        </view>
      </view>

      <view class="menu-section">
        <view class="menu-item" @click="goToHistory">
          <view class="menu-icon">📋</view>
          <text class="menu-text">兑换记录</text>
          <text class="menu-arrow">→</text>
        </view>
        <view class="menu-item" @click="goToSettings">
          <view class="menu-icon">⚙️</view>
          <text class="menu-text">设置</text>
          <text class="menu-arrow">→</text>
        </view>
        <view class="menu-item" @click="goToHelp">
          <view class="menu-icon">❓</view>
          <text class="menu-text">帮助与反馈</text>
          <text class="menu-arrow">→</text>
        </view>
        <view class="menu-item" @click="goToAbout">
          <view class="menu-icon">ℹ️</view>
          <text class="menu-text">关于我们</text>
          <text class="menu-arrow">→</text>
        </view>
      </view>

      <view class="invite-section">
        <view class="invite-card">
          <view class="invite-header">
            <text class="invite-icon">🎁</text>
            <view class="invite-info">
              <text class="invite-title">邀请好友赚分成</text>
              <text class="invite-desc">好友看广告，你拿5%分成，永久有效</text>
            </view>
          </view>
          <view class="invite-btn" @click="goToInvite">
            <text>立即邀请</text>
          </view>
        </view>
      </view>

      <view class="rules-section">
        <text class="rules-title">📜 平台规则</text>
        <view class="rules-list">
          <text class="rule">1. 120助农值 = 1元人民币</text>
          <text class="rule">2. 每日最多兑换100元，每月最多500元</text>
          <text class="rule">3. 任务助农值按广告平台对账期冻结</text>
          <text class="rule">4. 偷来的作物只能兑换实物，不能兑换助农值</text>
        </view>
      </view>

      <view class="logout-btn" @click="handleLogout">
        <text>退出登录</text>
      </view>
    </view>

    <view class="bottom-space"></view>
  </view>
</template>

<script>
/**
 * 我的页面组件
 * 功能：展示用户信息、快捷入口、菜单列表、邀请推广、平台规则
 */
import { getUserData } from '@/utils/index.js'

export default {
  /**
   * 组件数据
   */
  data() {
    return {
      // 用户基础信息
      userInfo: {
        nickname: '农场玩家',
        level: 1,
        isVip: false
      },
      // 用户数据（从本地存储获取）
      userData: {}
    }
  },
  
  /**
   * 页面加载时触发
   */
  onLoad() {
    this.loadData()
  },
  
  /**
   * 页面显示时触发
   */
  onShow() {
    this.loadData()
  },
  
  /**
   * 方法集合
   */
  methods: {
    /**
     * 加载用户数据
     */
    loadData() {
      const user = uni.getStorageSync('userInfo')
      if (user) {
        this.userInfo = user
      }
      this.userData = getUserData()
    },
    
    /**
     * 跳转到邀请页面
     */
    goToInvite() {
      uni.navigateTo({ url: '/pages/invite/invite' })
    },
    
    /**
     * 跳转到资产页面
     */
    goToAsset() {
      uni.switchTab({ url: '/pages/asset/asset' })
    },
    
    /**
     * 跳转到缴费页面
     */
    goToPay() {
      uni.navigateTo({ url: '/pages/pay/pay' })
    },
    
    /**
     * 跳转到商城页面（暂未实现）
     */
    goToShop() {
      uni.showToast({ title: '商城开发中', icon: 'none' })
    },
    
    /**
     * 跳转到兑换记录页面（暂未实现）
     */
    goToHistory() {
      uni.showToast({ title: '记录开发中', icon: 'none' })
    },
    
    /**
     * 跳转到设置页面（暂未实现）
     */
    goToSettings() {
      uni.showToast({ title: '设置开发中', icon: 'none' })
    },
    
    /**
     * 跳转到帮助页面（暂未实现）
     */
    goToHelp() {
      uni.showToast({ title: '帮助开发中', icon: 'none' })
    },
    
    /**
     * 跳转到关于页面（暂未实现）
     */
    goToAbout() {
      uni.showToast({ title: '关于开发中', icon: 'none' })
    },
    
    /**
     * 处理退出登录
     */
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
/**
 * 我的页面样式
 */
.mine-container {
  min-height: 100vh;
  background: #f9faf3;
  padding-bottom: 120rpx;
}

/**
 * 顶部用户信息区域
 */
.mine-header {
  position: relative;
  padding: 60rpx 30rpx 40rpx;
  overflow: hidden;
}

.header-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
}

.header-content {
  position: relative;
  z-index: 1;
}

/**
 * 用户卡片
 */
.user-card {
  display: flex;
  align-items: center;
  margin-bottom: 30rpx;
}

.avatar-wrapper {
  position: relative;
  margin-right: 25rpx;
}

.avatar {
  width: 110rpx;
  height: 110rpx;
  background: rgba(255, 255, 255, 0.25);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 56rpx;
  border: 4rpx solid rgba(255, 255, 255, 0.3);
}

.level-badge {
  position: absolute;
  bottom: -8rpx;
  left: 50%;
  transform: translateX(-50%);
  background: linear-gradient(135deg, #ffd700 0%, #ffb74d 100%);
  padding: 4rpx 16rpx;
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
  font-size: 36rpx;
  color: #fff;
  font-weight: bold;
  margin-bottom: 8rpx;
}

.vip-tag {
  display: inline-flex;
  align-items: center;
  background: linear-gradient(135deg, #ffd700 0%, #ffb74d 100%);
  padding: 4rpx 16rpx;
  border-radius: 15rpx;
  align-self: flex-start;
  
  text {
    font-size: 22rpx;
    color: #5d4037;
    font-weight: bold;
  }
}

.edit-btn {
  background: rgba(255, 255, 255, 0.2);
  padding: 12rpx 30rpx;
  border-radius: 25rpx;
  
  text {
    font-size: 26rpx;
    color: #fff;
  }
  
  &:active {
    opacity: 0.85;
  }
}

/**
 * 统计数据卡片
 */
.stats-card {
  display: flex;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 20rpx;
  padding: 30rpx;
  backdrop-filter: blur(10px);
}

.stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  
  &:active {
    opacity: 0.7;
  }
}

.stat-value {
  font-size: 40rpx;
  color: #fff;
  font-weight: bold;
  margin-bottom: 8rpx;
}

.stat-label {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.85);
}

.stat-divider {
  width: 2rpx;
  background: rgba(255, 255, 255, 0.25);
}

/**
 * 主要内容区
 */
.mine-content {
  padding: 0 30rpx;
  margin-top: -20rpx;
}

/**
 * 快捷入口
 */
.quick-actions {
  display: flex;
  background: #fff;
  border-radius: 24rpx;
  padding: 30rpx 20rpx;
  margin-bottom: 25rpx;
  box-shadow: 0 8rpx 25rpx rgba(63, 104, 57, 0.1);
}

.action-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  
  &:active {
    opacity: 0.7;
    transform: scale(0.95);
  }
}

.action-icon {
  width: 80rpx;
  height: 80rpx;
  background: linear-gradient(135deg, rgba(63, 104, 57, 0.08) 0%, rgba(63, 104, 57, 0.12) 100%);
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 44rpx;
  margin-bottom: 12rpx;
}

.action-name {
  font-size: 26rpx;
  color: #333;
}

/**
 * 菜单列表
 */
.menu-section {
  background: #fff;
  border-radius: 20rpx;
  margin-bottom: 25rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 28rpx 30rpx;
  border-bottom: 2rpx solid #f5f5f5;
  
  &:last-child {
    border-bottom: none;
  }
  
  &:active {
    background: #fafafa;
  }
}

.menu-icon {
  width: 56rpx;
  height: 56rpx;
  background: rgba(63, 104, 57, 0.08);
  border-radius: 15rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  margin-right: 20rpx;
}

.menu-text {
  flex: 1;
  font-size: 28rpx;
  color: #333;
}

.menu-arrow {
  font-size: 28rpx;
  color: #999;
}

/**
 * 邀请区域
 */
.invite-section {
  margin-bottom: 25rpx;
}

.invite-card {
  background: linear-gradient(135deg, #fff8e0 0%, #ffe8c0 100%);
  border-radius: 20rpx;
  padding: 30rpx;
  border: 2rpx solid rgba(125, 86, 45, 0.15);
}

.invite-header {
  display: flex;
  align-items: center;
  margin-bottom: 25rpx;
}

.invite-icon {
  width: 70rpx;
  height: 70rpx;
  background: rgba(255, 215, 0, 0.2);
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48rpx;
  margin-right: 20rpx;
}

.invite-info {
  flex: 1;
}

.invite-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 8rpx;
}

.invite-desc {
  font-size: 24rpx;
  color: #666;
}

.invite-btn {
  background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
  border-radius: 30rpx;
  padding: 22rpx;
  text-align: center;
  
  text {
    font-size: 28rpx;
    color: #fff;
    font-weight: bold;
  }
  
  &:active {
    opacity: 0.9;
    transform: scale(0.98);
  }
}

/**
 * 平台规则区域
 */
.rules-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 25rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.04);
}

.rules-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 15rpx;
}

.rules-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.rule {
  font-size: 24rpx;
  color: #666;
  line-height: 1.6;
}

/**
 * 退出登录按钮
 */
.logout-btn {
  background: #f5f5f5;
  border-radius: 30rpx;
  padding: 28rpx;
  text-align: center;
  
  text {
    font-size: 28rpx;
    color: #666;
  }
  
  &:active {
    background: #eee;
  }
}

/**
 * 底部占位
 */
.bottom-space {
  height: 30rpx;
}
</style>