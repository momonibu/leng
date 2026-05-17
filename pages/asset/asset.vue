<template>
  <view class="asset-container page-fade-in">
    <view class="asset-header">
      <text class="header-title">社区物业</text>
      <text class="header-subtitle">缴费、报修、公告和邻里服务</text>
    </view>

    <scroll-view class="asset-content" scroll-y refresher-enabled @refresherrefresh="onRefresh" :refresher-triggered="refreshing">
      <view class="property-card">
        <view class="property-row">
          <text class="property-label">当前绑定小区</text>
          <text class="property-value">春和花园</text>
        </view>
        <view class="property-row">
          <text class="property-label">物业费余额</text>
          <text class="property-value">126.5元</text>
        </view>
        <view class="property-row">
          <text class="property-label">本月待缴</text>
          <text class="property-value green">0元</text>
        </view>
      </view>

      <view class="property-grid">
        <view
          v-for="service in propertyServices"
          :key="service.id"
          class="property-service"
          @tap="handleServiceTap(service)"
        >
          <view class="service-symbol">
            <text>{{ service.symbol }}</text>
          </view>
          <text class="service-name">{{ service.name }}</text>
        </view>
      </view>

      <view class="notice-section card">
        <view class="section-header">
          <text class="section-title">最新公告</text>
        </view>
        <view
          v-for="notice in notices"
          :key="notice.id"
          class="notice-item"
        >
          <view>
            <text class="notice-title">{{ notice.title }}</text>
            <text class="notice-time">{{ notice.time }}</text>
          </view>
          <text class="notice-arrow">›</text>
        </view>
      </view>

      <view class="assist-card">
        <view class="section-header">
          <text class="section-title">助农物业联动</text>
          <text class="assist-tag">可抵扣</text>
        </view>
        <view class="assist-row">
          <view>
            <text class="assist-title">可用助农值 {{ userData.zhNongZhi || 0 }}</text>
            <text class="assist-desc">可用于生活缴费和运费抵扣，120助农值 = 1元</text>
          </view>
          <view class="assist-btn" @tap="goToPay">
            <text>去缴费</text>
          </view>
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
      propertyServices: [
        { id: 'propertyFee', name: '物业费缴纳', symbol: '物' },
        { id: 'utilities', name: '水电费缴纳', symbol: '水' },
        { id: 'repair', name: '报修申请', symbol: '修' },
        { id: 'express', name: '快递代收', symbol: '快' },
        { id: 'notice', name: '社区公告', symbol: '告' },
        { id: 'neighbor', name: '邻里互助', symbol: '邻' },
        { id: 'group', name: '助农团购', symbol: '团' },
        { id: 'points', name: '物业积分', symbol: '分' }
      ],
      notices: [
        { id: 1, title: '本周六小区公共区域绿化养护', time: '今天 09:30' },
        { id: 2, title: '春季助农团购提货点开放通知', time: '昨天 18:20' },
        { id: 3, title: '地下车库照明检修安排', time: '05-15 14:00' }
      ],
      recentRecords: [
        { id: 1, icon: 'AD', title: '观看广告获得', time: '10分钟前', amount: '+1', type: 'income' },
        { id: 2, icon: '农', title: '农场收获', time: '30分钟前', amount: '+5', type: 'income' },
        { id: 3, icon: '值', title: '助农值解冻', time: '1小时前', amount: '+10', type: 'income' },
        { id: 4, icon: '电', title: '电费兑换', time: '2小时前', amount: '-120', type: 'expense' },
        { id: 5, icon: 'AD', title: '观看广告获得', time: '3小时前', amount: '+1', type: 'income' }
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
          setTimeout(step, 16)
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
    },

    handleServiceTap(service) {
      if (service.id === 'utilities' || service.id === 'propertyFee') {
        uni.navigateTo({ url: '/pages/pay/pay' })
        return
      }

      uni.showToast({ title: `${service.name}正在打磨中`, icon: 'none' })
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
  padding: calc(var(--status-bar-height, 44px) + 36rpx) 40rpx 28rpx;
  background: #f9faf3;
  display: flex;
  flex-direction: column;
}

.header-title {
  font-size: 44rpx;
  color: #333333;
  font-weight: bold;
}

.header-subtitle {
  margin-top: 10rpx;
  font-size: 24rpx;
  color: #999999;
}

.asset-content {
  padding: 0 30rpx;
  height: calc(100vh - var(--status-bar-height, 44px) - 112rpx);
  box-sizing: border-box;
}

.card {
  background: #fff;
  border-radius: 24rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 8rpx 28rpx rgba(63, 104, 57, 0.06);
}

.property-card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 30rpx;
  box-shadow: 0 8rpx 28rpx rgba(63, 104, 57, 0.08);
}

.property-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18rpx 0;
}

.property-row:not(:last-child) {
  border-bottom: 2rpx solid #f1f3ed;
}

.property-label {
  font-size: 26rpx;
  color: #999999;
}

.property-value {
  font-size: 30rpx;
  font-weight: 700;
  color: #333333;
}

.property-value.green {
  color: #4CAF50;
}

.property-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
  margin: 24rpx 0;
}

.property-service {
  width: calc((100% - 20rpx) / 2);
  min-height: 150rpx;
  padding: 24rpx;
  box-sizing: border-box;
  border-radius: 24rpx;
  background: #ffffff;
  display: flex;
  align-items: center;
  gap: 18rpx;
  box-shadow: 0 8rpx 28rpx rgba(63, 104, 57, 0.06);
}

.property-service:active,
.assist-btn:active {
  transform: scale(0.98);
}

.service-symbol {
  width: 64rpx;
  height: 64rpx;
  border-radius: 18rpx;
  background: rgba(76, 175, 80, 0.12);
  color: #4CAF50;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  font-weight: 800;
}

.service-name {
  flex: 1;
  font-size: 28rpx;
  font-weight: 600;
  color: #333333;
}

.notice-item {
  padding: 22rpx 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.notice-item:not(:last-child) {
  border-bottom: 2rpx solid #f1f3ed;
}

.notice-title,
.notice-time {
  display: block;
}

.notice-title {
  font-size: 28rpx;
  font-weight: 600;
  color: #333333;
}

.notice-time {
  margin-top: 8rpx;
  font-size: 22rpx;
  color: #999999;
}

.notice-arrow {
  font-size: 42rpx;
  color: #c2c9bc;
}

.assist-card {
  margin-bottom: 24rpx;
  padding: 28rpx;
  border-radius: 24rpx;
  background: #ffffff;
  box-shadow: 0 8rpx 28rpx rgba(63, 104, 57, 0.08);
}

.assist-tag {
  padding: 6rpx 16rpx;
  border-radius: 999rpx;
  background: rgba(76, 175, 80, 0.12);
  color: #4CAF50;
  font-size: 22rpx;
  font-weight: 700;
}

.assist-row {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.assist-title,
.assist-desc {
  display: block;
}

.assist-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #333333;
}

.assist-desc {
  margin-top: 8rpx;
  font-size: 22rpx;
  color: #999999;
  line-height: 34rpx;
}

.assist-btn {
  flex: 0 0 auto;
  padding: 16rpx 28rpx;
  border-radius: 999rpx;
  background: #4CAF50;
  color: #ffffff;
  font-size: 26rpx;
  font-weight: 700;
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
