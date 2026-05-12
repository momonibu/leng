<template>
  <view class="invite-container">
    <view class="invite-header">
      <view class="back-btn" @click="goBack">
        <text>←</text>
      </view>
      <text class="header-title">🎁 邀请好友</text>
      <view class="header-right"></view>
    </view>

    <view class="invite-content">
      <view class="invite-card">
        <view class="invite-badge">
          <text>邀请奖励</text>
        </view>
        <view class="invite-main">
          <text class="invite-icon">💰</text>
          <view class="invite-reward">
            <text class="reward-value">5%</text>
            <text class="reward-label">永久分成</text>
          </view>
        </view>
        <text class="invite-desc">好友看广告获得的收益，你可获得5%分成，永久有效</text>
      </view>

      <view class="stats-section">
        <view class="stat-card">
          <text class="stat-value">{{ userData.inviteCount }}</text>
          <text class="stat-label">邀请人数</text>
        </view>
        <view class="stat-card">
          <text class="stat-value">{{ userData.totalInviteReward }}</text>
          <text class="stat-label">累计收益</text>
        </view>
      </view>

      <view class="invite-code-section">
        <text class="section-title">🔑 我的邀请码</text>
        <view class="code-card">
          <text class="code-value">{{ inviteCode }}</text>
          <view class="copy-btn" @click="copyCode">
            <text>复制</text>
          </view>
        </view>
      </view>

      <view class="share-section">
        <text class="section-title">📤 分享邀请</text>
        <view class="share-options">
          <view class="share-item" @click="shareToFriend">
            <text class="share-icon">👥</text>
            <text class="share-name">微信好友</text>
          </view>
          <view class="share-item" @click="shareToGroup">
            <text class="share-icon">💬</text>
            <text class="share-name">微信群</text>
          </view>
          <view class="share-item" @click="shareQrcode">
            <text class="share-icon">📷</text>
            <text class="share-name">生成海报</text>
          </view>
        </view>
      </view>

      <view class="rules-section">
        <text class="section-title">📜 邀请规则</text>
        <view class="rules-list">
          <text class="rule">1. 邀请好友成功注册并登录</text>
          <text class="rule">2. 好友每次看广告获得助农值</text>
          <text class="rule">3. 你获得好友广告收益的5%分成</text>
          <text class="rule">4. 分成永久有效，不设上限</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { getUserData } from '@/utils/index.js'

export default {
  data() {
    return {
      userData: {},
      inviteCode: 'FARM2024'
    }
  },
  onLoad() {
    this.userData = getUserData()
  },
  methods: {
    goBack() {
      uni.navigateBack()
    },
    copyCode() {
      uni.setClipboardData({
        data: this.inviteCode,
        success: () => {
          uni.showToast({ title: '复制成功', icon: 'success' })
        }
      })
    },
    shareToFriend() {
      uni.showToast({ title: '分享给好友', icon: 'none' })
    },
    shareToGroup() {
      uni.showToast({ title: '分享到群聊', icon: 'none' })
    },
    shareQrcode() {
      uni.showToast({ title: '生成海报中', icon: 'none' })
    }
  }
}
</script>

<style lang="scss">
.invite-container {
  min-height: 100vh;
  background: #f9faf3;
}

.invite-header {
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
  width: 60rpx;
}

.invite-content {
  padding: 20rpx;
}

.invite-card {
  background: linear-gradient(135deg, #6b8a6b 0%, #3f6839 100%);
  border-radius: 20rpx;
  padding: 30rpx;
  margin-bottom: 25rpx;
  color: #fff;
  text-align: center;
}

.invite-badge {
  display: inline-block;
  background: rgba(255, 255, 255, 0.2);
  padding: 8rpx 20rpx;
  border-radius: 20rpx;
  margin-bottom: 20rpx;
  
  text {
    font-size: 24rpx;
  }
}

.invite-main {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 20rpx;
}

.invite-icon {
  font-size: 64rpx;
  margin-right: 20rpx;
}

.invite-reward {
  display: flex;
  flex-direction: column;
}

.reward-value {
  font-size: 56rpx;
  font-weight: bold;
}

.reward-label {
  font-size: 24rpx;
  opacity: 0.8;
}

.invite-desc {
  font-size: 26rpx;
  opacity: 0.8;
}

.stats-section {
  display: flex;
  gap: 20rpx;
  margin-bottom: 25rpx;
}

.stat-card {
  flex: 1;
  background: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
  text-align: center;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.05);
}

.stat-value {
  display: block;
  font-size: 40rpx;
  color: #3f6839;
  font-weight: bold;
  margin-bottom: 10rpx;
}

.stat-label {
  font-size: 24rpx;
  color: #666;
}

.section-title {
  display: block;
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 15rpx;
}

.invite-code-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 25rpx;
  margin-bottom: 25rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.05);
}

.code-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #f9faf3;
  border-radius: 15rpx;
  padding: 20rpx;
}

.code-value {
  font-size: 36rpx;
  font-weight: bold;
  color: #3f6839;
  letter-spacing: 4rpx;
}

.copy-btn {
  background: #3f6839;
  padding: 12rpx 30rpx;
  border-radius: 25rpx;
  
  text {
    font-size: 26rpx;
    color: #fff;
  }
}

.share-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 25rpx;
  margin-bottom: 25rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.05);
}

.share-options {
  display: flex;
  justify-content: space-around;
}

.share-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20rpx;
  
  &:active {
    opacity: 0.7;
  }
}

.share-icon {
  font-size: 56rpx;
  margin-bottom: 10rpx;
}

.share-name {
  font-size: 26rpx;
  color: #333;
}

.rules-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 25rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.05);
}

.rules-list {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
}

.rule {
  font-size: 26rpx;
  color: #666;
  line-height: 1.5;
}
</style>