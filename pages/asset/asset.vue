<template>
  <view class="asset-container page-fade-in">
    <!-- 顶部导航栏 -->
    <view class="asset-header">
      <text class="header-title">💰 我的资产</text>
    </view>

    <scroll-view class="asset-content" scroll-y refresher-enabled @refresherrefresh="onRefresh" :refresher-triggered="refreshing">
      <!-- 助农值卡片 -->
      <view class="zhnongzhi-card">
        <view class="zhnongzhi-main">
          <view class="icon-wrapper">
            <text class="zhnongzhi-icon">💎</text>
          </view>
          <view class="zhnongzhi-info">
            <text class="zhnongzhi-value">{{ animatedZhNongZhi }}</text>
            <text class="zhnongzhi-label">可用助农值</text>
          </view>
        </view>
        <view class="zhnongzhi-footer">
          <text class="exchange-rate">120助农值 = 1元</text>
          <view class="exchange-btn" @click="goToPay">
            <text>立即兑换</text>
          </view>
        </view>
      </view>

      <!-- 冻结助农值 -->
      <view class="frozen-section card">
        <view class="section-header">
          <text class="section-title">❄️ 冻结中的助农值</text>
          <text class="frozen-total">共 {{ frozenTotal }} 助农值</text>
        </view>
        <view v-if="frozenDetails.length > 0" class="frozen-list">
          <view v-for="(item, index) in frozenDetails" :key="index" class="frozen-item">
            <view class="frozen-info">
              <text class="frozen-amount">+{{ item.amount }}</text>
              <text class="frozen-source">{{ getSourceName(item.source) }} · {{ getPlatformName(item.platform) }}</text>
            </view>
            <view class="frozen-time">
              <text>{{ getDaysLeft(item.expiresAt) }}天后解冻</text>
            </view>
          </view>
        </view>
        <view v-else class="empty-state">
          <text class="empty-state-icon">🎁</text>
          <text class="empty-state-text">暂无冻结的助农值</text>
        </view>
      </view>

      <!-- 金币 -->
      <view class="gold-card">
        <view class="gold-icon-wrapper">
          <text class="gold-icon">🪙</text>
        </view>
        <view class="gold-info">
          <text class="gold-value">{{ userData.gold || 0 }}</text>
          <text class="gold-label">金币</text>
        </view>
        <text class="gold-desc">农场游戏中获得</text>
      </view>

      <!-- 仓库 -->
      <view class="inventory-section card">
        <view class="section-header">
          <text class="section-title">📦 我的仓库</text>
          <text class="inventory-count">共 {{ inventoryCount }} 件物品</text>
        </view>
        <view v-if="userData.inventory && userData.inventory.length > 0" class="inventory-grid">
          <view v-for="item in userData.inventory.slice(0, 12)" :key="item.id" class="inventory-item">
            <view class="item-icon-wrapper">
              <text class="item-icon">{{ item.icon }}</text>
            </view>
            <text class="item-name">{{ item.name }}</text>
            <text class="item-amount">x{{ item.count }}</text>
          </view>
        </view>
        <view v-else class="empty-state">
          <text class="empty-state-icon">📦</text>
          <text class="empty-state-text">仓库空空如也</text>
          <text class="empty-state-hint">去农场收获吧！</text>
        </view>
      </view>

      <!-- 收支记录 -->
      <view class="record-section card">
        <view class="section-header">
          <text class="section-title">📊 收支记录</text>
        </view>
        <view v-if="recentRecords.length > 0" class="record-list">
          <view v-for="(record, index) in recentRecords" :key="index" class="record-item">
            <view class="record-icon-wrapper">
              <text>{{ record.icon }}</text>
            </view>
            <view class="record-info">
              <text class="record-title">{{ record.title }}</text>
              <text class="record-time">{{ record.time }}</text>
            </view>
            <text :class="['record-amount', record.type]">{{ record.amount }}</text>
          </view>
        </view>
        <view v-else class="empty-state">
          <text class="empty-state-icon">📊</text>
          <text class="empty-state-text">暂无收支记录</text>
        </view>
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
      userData: {},
      frozenDetails: [],
      inventoryCount: 0,
      animatedZhNongZhi: 0,
      refreshing: false,
      recentRecords: [
        { id: 1, icon: '📺', title: '观看广告获得', time: '10分钟前', amount: '+1', type: 'income' },
        { id: 2, icon: '🌾', title: '农场收获', time: '30分钟前', amount: '+5', type: 'income' },
        { id: 3, icon: '💎', title: '助农值解冻', time: '1小时前', amount: '+10', type: 'income' },
        { id: 4, icon: '⚡', title: '电费兑换', time: '2小时前', amount: '-120', type: 'expense' },
        { id: 5, icon: '📺', title: '观看广告获得', time: '3小时前', amount: '+1', type: 'income' }
      ]
    }
  },

  computed: {
    frozenTotal() {
      return this.frozenDetails.reduce((sum, item) => sum + (item.amount || 0), 0)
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
      this.userData = getUserData()
      this.frozenDetails = this.userData.frozenDetails || []
      this.inventoryCount = (this.userData.inventory || []).reduce((sum, item) => sum + (item.count || item.amount || 0), 0)
      this.animateNumber(this.userData.zhNongZhi || 0)
    },

    onRefresh() {
      this.refreshing = true
      this.loadData()
      setTimeout(() => { this.refreshing = false }, 500)
    },

    animateNumber(target) {
      const start = this.animatedZhNongZhi
      const diff = target - start
      if (diff === 0) return
      const duration = 600
      const startTime = Date.now()
      const step = () => {
        const elapsed = Date.now() - startTime
        const progress = Math.min(elapsed / duration, 1)
        const eased = 1 - Math.pow(1 - progress, 3)
        this.animatedZhNongZhi = Math.round(start + diff * eased)
        if (progress < 1) {
          requestAnimationFrame(step)
        }
      }
      step()
    },

    getSourceName(source) {
      const names = { farm: '农场', task: '任务', invite: '邀请' }
      return names[source] || source
    },

    getPlatformName(platform) {
      const names = { youliang: '优量汇', chuanshan: '穿山甲' }
      return names[platform] || ''
    },

    getDaysLeft(expiresAt) {
      const diff = (expiresAt || Date.now()) - Date.now()
      const days = Math.ceil(diff / (1000 * 60 * 60 * 24))
      return days > 0 ? days : 0
    },

    goToPay() {
      uni.navigateTo({ url: '/pages/pay/pay' })
    }
  }
}
</script>

<style lang="scss">
.asset-container {
  min-height: 100vh;
  background: #f9faf3;
  padding-bottom: 120rpx;
}

.asset-header {
  background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
  padding: 60rpx 30rpx 30rpx;
}

.header-title {
  font-size: 36rpx;
  color: #fff;
  font-weight: bold;
}

.asset-content {
  padding: 0 30rpx;
  margin-top: -20rpx;
  height: calc(100vh - 100rpx);
}

.card {
  background: #fff;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.04);
}

/* 助农值卡片 */
.zhnongzhi-card {
  background: #fff;
  border-radius: 24rpx;
  padding: 32rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 8rpx 28rpx rgba(63, 104, 57, 0.12);
  position: relative;
  overflow: hidden;
  &::before {
    content: '';
    position: absolute;
    top: -80rpx;
    right: -40rpx;
    width: 180rpx;
    height: 180rpx;
    background: linear-gradient(135deg, rgba(63, 104, 57, 0.08) 0%, transparent 100%);
    border-radius: 50%;
  }
}

.zhnongzhi-main {
  display: flex;
  align-items: center;
  margin-bottom: 24rpx;
  position: relative;
  z-index: 1;
}

.icon-wrapper {
  width: 88rpx;
  height: 88rpx;
  background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 24rpx;
}

.zhnongzhi-icon { font-size: 48rpx; }

.zhnongzhi-info {
  display: flex;
  flex-direction: column;
}

.zhnongzhi-value {
  font-size: 48rpx;
  color: #3f6839;
  font-weight: bold;
}

.zhnongzhi-label {
  font-size: 24rpx;
  color: #999;
  margin-top: 4rpx;
}

.zhnongzhi-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 20rpx;
  border-top: 2rpx solid #f0f0f0;
}

.exchange-rate { font-size: 24rpx; color: #666; }

.exchange-btn {
  background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
  padding: 14rpx 32rpx;
  border-radius: 30rpx;
  text { font-size: 26rpx; color: #fff; font-weight: bold; }
  &:active { opacity: 0.9; transform: scale(0.98); }
}

/* 通用区块 */
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #1a1c18;
}

.frozen-total, .inventory-count { font-size: 22rpx; color: #999; }

/* 冻结列表 */
.frozen-list { display: flex; flex-direction: column; gap: 12rpx; }

.frozen-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18rpx;
  background: #f8f9f4;
  border-radius: 14rpx;
}

.frozen-amount { font-size: 28rpx; color: #3f6839; font-weight: bold; }
.frozen-source { font-size: 22rpx; color: #666; margin-top: 4rpx; display: block; }

.frozen-time {
  font-size: 24rpx;
  color: #7d562d;
  font-weight: bold;
  background: rgba(125, 86, 45, 0.08);
  padding: 8rpx 16rpx;
  border-radius: 20rpx;
}

/* 金币 */
.gold-card {
  background: linear-gradient(135deg, #fff8e0 0%, #ffe8c0 100%);
  border-radius: 20rpx;
  padding: 28rpx;
  display: flex;
  align-items: center;
  border: 2rpx solid rgba(125, 86, 45, 0.12);
  margin-bottom: 20rpx;
}

.gold-icon-wrapper {
  width: 72rpx;
  height: 72rpx;
  background: rgba(125, 86, 45, 0.1);
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;
}

.gold-icon { font-size: 40rpx; }
.gold-info { flex: 1; display: flex; flex-direction: column; }
.gold-value { font-size: 40rpx; color: #7d562d; font-weight: bold; }
.gold-label { font-size: 22rpx; color: #997744; }
.gold-desc { font-size: 22rpx; color: #997744; }

/* 仓库 */
.inventory-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12rpx;
}

.inventory-item {
  background: #f8f9f4;
  border-radius: 14rpx;
  padding: 18rpx 12rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.item-icon-wrapper {
  width: 52rpx;
  height: 52rpx;
  background: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 8rpx;
}

.item-icon { font-size: 30rpx; }
.item-name { font-size: 20rpx; color: #333; margin-bottom: 4rpx; }
.item-amount { font-size: 18rpx; color: #3f6839; font-weight: bold; }

/* 收支记录 */
.record-list { display: flex; flex-direction: column; }

.record-item {
  display: flex;
  align-items: center;
  padding: 18rpx 0;
  &:not(:last-child) { border-bottom: 2rpx solid #f5f5f5; }
}

.record-icon-wrapper {
  width: 56rpx;
  height: 56rpx;
  background: rgba(63, 104, 57, 0.06);
  border-radius: 14rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16rpx;
  font-size: 28rpx;
}

.record-info { flex: 1; display: flex; flex-direction: column; }
.record-title { font-size: 26rpx; color: #333; }
.record-time { font-size: 20rpx; color: #999; margin-top: 4rpx; }

.record-amount {
  font-size: 28rpx;
  font-weight: bold;
  &.income { color: #3f6839; }
  &.expense { color: #ff6b6b; }
}

.bottom-space { height: 30rpx; }
</style>
