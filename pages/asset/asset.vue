<template>
  <!-- 资产页面容器 -->
  <view class="asset-container">
    <!-- 顶部导航栏 -->
    <view class="asset-header">
      <view class="header-bg"></view>
      <view class="header-content">
        <text class="header-title">💰 我的资产</text>
      </view>
    </view>

    <!-- 主要内容区 -->
    <view class="asset-content">
      <!-- 助农值卡片 -->
      <view class="zhnongzhi-card">
        <view class="zhnongzhi-main">
          <view class="icon-wrapper">
            <text class="zhnongzhi-icon">💎</text>
          </view>
          <view class="zhnongzhi-info">
            <text class="zhnongzhi-value">{{ userData.zhNongZhi }}</text>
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

      <!-- 冻结助农值区域 -->
      <view class="frozen-section">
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
          <text class="empty-icon">🎁</text>
          <text class="empty-text">暂无冻结的助农值</text>
        </view>
      </view>

      <!-- 金币卡片 -->
      <view class="gold-section">
        <view class="gold-card">
          <view class="gold-icon-wrapper">
            <text class="gold-icon">🪙</text>
          </view>
          <view class="gold-info">
            <text class="gold-value">{{ userData.gold }}</text>
            <text class="gold-label">金币</text>
          </view>
          <view class="gold-desc">农场游戏中获得</view>
        </view>
      </view>

      <!-- 仓库区域 -->
      <view class="inventory-section">
        <view class="section-header">
          <text class="section-title">📦 我的仓库</text>
          <text class="inventory-count">共 {{ inventoryCount }} 件物品</text>
        </view>
        <view v-if="userData.inventory.length > 0" class="inventory-grid">
          <view v-for="item in userData.inventory.slice(0, 12)" :key="item.id" class="inventory-item">
            <view class="item-icon-wrapper">
              <text class="item-icon">{{ item.icon }}</text>
            </view>
            <text class="item-name">{{ item.type }}</text>
            <text class="item-amount">x{{ item.amount }}</text>
          </view>
        </view>
        <view v-else class="empty-state">
          <text class="empty-icon">📦</text>
          <text class="empty-text">仓库空空如也</text>
          <text class="empty-hint">去农场收获吧!</text>
        </view>
      </view>

      <!-- 收支记录区域 -->
      <view class="record-section">
        <view class="section-header">
          <text class="section-title">📊 收支记录</text>
        </view>
        <view class="record-list">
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
      </view>
    </view>

    <!-- 底部占位 -->
    <view class="bottom-space"></view>
  </view>
</template>

<script>
/**
 * 资产页面组件
 * 功能：展示用户资产信息，包括助农值、金币、仓库物品、收支记录
 */
import { getUserData } from '@/utils/index.js'

export default {
  /**
   * 组件数据
   */
  data() {
    return {
      // 用户数据
      userData: {},
      // 冻结助农值详情
      frozenDetails: [],
      // 仓库物品总数
      inventoryCount: 0,
      // 最近收支记录（模拟数据）
      recentRecords: [
        { id: 1, icon: '📺', title: '观看广告获得', time: '10分钟前', amount: '+1', type: 'income' },
        { id: 2, icon: '🌾', title: '农场收获', time: '30分钟前', amount: '+5', type: 'income' },
        { id: 3, icon: '💎', title: '助农值解冻', time: '1小时前', amount: '+10', type: 'income' },
        { id: 4, icon: '⚡', title: '电费兑换', time: '2小时前', amount: '-120', type: 'expense' },
        { id: 5, icon: '📺', title: '观看广告获得', time: '3小时前', amount: '+1', type: 'income' }
      ]
    }
  },
  
  /**
   * 计算属性
   */
  computed: {
    /**
     * 冻结助农值总数
     */
    frozenTotal() {
      return this.frozenDetails.reduce((sum, item) => sum + item.amount, 0)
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
      this.userData = getUserData()
      this.frozenDetails = this.userData.frozenDetails || []
      this.inventoryCount = this.userData.inventory.reduce((sum, item) => sum + item.amount, 0)
    },
    
    /**
     * 获取来源名称
     * @param {string} source - 来源标识
     */
    getSourceName(source) {
      const names = {
        farm: '农场',
        task: '任务',
        invite: '邀请'
      }
      return names[source] || source
    },
    
    /**
     * 获取平台名称
     * @param {string} platform - 平台标识
     */
    getPlatformName(platform) {
      const names = {
        youliang: '优量汇',
        chuanshan: '穿山甲'
      }
      return names[platform] || ''
    },
    
    /**
     * 计算距离解冻剩余天数
     * @param {number} expiresAt - 解冻时间戳
     */
    getDaysLeft(expiresAt) {
      const now = Date.now()
      const diff = expiresAt - now
      const days = Math.ceil(diff / (1000 * 60 * 60 * 24))
      return days > 0 ? days : 0
    },
    
    /**
     * 跳转到缴费页面
     */
    goToPay() {
      uni.navigateTo({ url: '/pages/pay/pay' })
    }
  }
}
</script>

<style lang="scss">
/**
 * 资产页面样式
 */
.asset-container {
  min-height: 100vh;
  background: #f9faf3;
  padding-bottom: 120rpx;
}

/**
 * 顶部导航栏
 */
.asset-header {
  position: relative;
  padding: 60rpx 30rpx 30rpx;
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

.header-title {
  font-size: 36rpx;
  color: #fff;
  font-weight: bold;
}

/**
 * 主要内容区
 */
.asset-content {
  padding: 0 30rpx;
  margin-top: -20rpx;
}

/**
 * 助农值卡片
 */
.zhnongzhi-card {
  background: #fff;
  border-radius: 24rpx;
  padding: 35rpx;
  margin-bottom: 25rpx;
  box-shadow: 0 8rpx 28rpx rgba(63, 104, 57, 0.15);
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: -100rpx;
    right: -50rpx;
    width: 200rpx;
    height: 200rpx;
    background: linear-gradient(135deg, rgba(63, 104, 57, 0.1) 0%, transparent 100%);
    border-radius: 50%;
  }
}

.zhnongzhi-main {
  display: flex;
  align-items: center;
  margin-bottom: 25rpx;
}

.icon-wrapper {
  width: 100rpx;
  height: 100rpx;
  background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
  border-radius: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 25rpx;
}

.zhnongzhi-icon {
  font-size: 56rpx;
}

.zhnongzhi-info {
  display: flex;
  flex-direction: column;
}

.zhnongzhi-value {
  font-size: 52rpx;
  color: #3f6839;
  font-weight: bold;
}

.zhnongzhi-label {
  font-size: 26rpx;
  color: #999;
  margin-top: 8rpx;
}

.zhnongzhi-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 20rpx;
  border-top: 2rpx solid #f0f0f0;
}

.exchange-rate {
  font-size: 24rpx;
  color: #666;
}

.exchange-btn {
  background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
  padding: 16rpx 36rpx;
  border-radius: 30rpx;
  
  text {
    font-size: 26rpx;
    color: #fff;
    font-weight: bold;
  }
  
  &:active {
    opacity: 0.9;
    transform: scale(0.98);
  }
}

/**
 * 通用区域样式
 */
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #2d3436;
}

/**
 * 冻结助农值区域
 */
.frozen-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 25rpx;
  margin-bottom: 25rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.04);
}

.frozen-total {
  font-size: 24rpx;
  color: #999;
}

.frozen-list {
  display: flex;
  flex-direction: column;
  gap: 15rpx;
}

.frozen-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx;
  background: #f8f9f4;
  border-radius: 16rpx;
}

.frozen-info {
  display: flex;
  flex-direction: column;
}

.frozen-amount {
  font-size: 30rpx;
  color: #3f6839;
  font-weight: bold;
}

.frozen-source {
  font-size: 24rpx;
  color: #666;
  margin-top: 5rpx;
}

.frozen-time {
  font-size: 26rpx;
  color: #7d562d;
  font-weight: bold;
  background: rgba(125, 86, 45, 0.1);
  padding: 8rpx 16rpx;
  border-radius: 20rpx;
}

/**
 * 空状态样式
 */
.empty-state {
  text-align: center;
  padding: 50rpx;
}

.empty-icon {
  font-size: 72rpx;
  display: block;
  margin-bottom: 20rpx;
}

.empty-text {
  font-size: 28rpx;
  color: #999;
  display: block;
}

.empty-hint {
  font-size: 24rpx;
  color: #666;
  margin-top: 10rpx;
}

/**
 * 金币卡片
 */
.gold-section {
  margin-bottom: 25rpx;
}

.gold-card {
  background: linear-gradient(135deg, #fff8e0 0%, #ffe8c0 100%);
  border-radius: 20rpx;
  padding: 30rpx;
  display: flex;
  align-items: center;
  border: 2rpx solid rgba(125, 86, 45, 0.15);
}

.gold-icon-wrapper {
  width: 80rpx;
  height: 80rpx;
  background: rgba(125, 86, 45, 0.1);
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;
}

.gold-icon {
  font-size: 44rpx;
}

.gold-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.gold-value {
  font-size: 44rpx;
  color: #7d562d;
  font-weight: bold;
}

.gold-label {
  font-size: 24rpx;
  color: #997744;
}

.gold-desc {
  font-size: 22rpx;
  color: #997744;
}

/**
 * 仓库区域
 */
.inventory-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 25rpx;
  margin-bottom: 25rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.04);
}

.inventory-count {
  font-size: 24rpx;
  color: #999;
}

.inventory-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15rpx;
}

.inventory-item {
  background: #f8f9f4;
  border-radius: 16rpx;
  padding: 20rpx 15rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.item-icon-wrapper {
  width: 60rpx;
  height: 60rpx;
  background: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12rpx;
}

.item-icon {
  font-size: 36rpx;
}

.item-name {
  font-size: 22rpx;
  color: #333;
  margin-bottom: 5rpx;
}

.item-amount {
  font-size: 20rpx;
  color: #3f6839;
  font-weight: bold;
}

/**
 * 收支记录区域
 */
.record-section {
  background: #fff;
  border-radius: 20rpx;
  padding: 25rpx;
  box-shadow: 0 4rpx 15rpx rgba(0, 0, 0, 0.04);
}

.record-list {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.record-item {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  
  &:not(:last-child) {
    border-bottom: 2rpx solid #f5f5f5;
  }
}

.record-icon-wrapper {
  width: 60rpx;
  height: 60rpx;
  background: rgba(63, 104, 57, 0.08);
  border-radius: 15rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;
  font-size: 32rpx;
}

.record-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.record-title {
  font-size: 28rpx;
  color: #333;
}

.record-time {
  font-size: 22rpx;
  color: #999;
  margin-top: 5rpx;
}

.record-amount {
  font-size: 30rpx;
  font-weight: bold;
  
  &.income {
    color: #3f6839;
  }
  
  &.expense {
    color: #ff6b6b;
  }
}

/**
 * 底部占位
 */
.bottom-space {
  height: 30rpx;
}
</style>