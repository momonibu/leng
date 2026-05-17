<template>
  <view class="task-container page-fade-in">
    <view class="task-header">
      <text class="header-title">助农中心</text>
      <text class="header-subtitle">用游戏收成与碎片任务，兑换真实农产品</text>
    </view>

    <scroll-view class="aid-content" scroll-y :show-scrollbar="false">
      <view class="asset-overview-card">
        <view class="overview-row primary">
          <view>
            <text class="overview-label">助农值</text>
            <text class="overview-desc">可兑换、可抵扣、可缴费</text>
          </view>
          <text class="overview-value">{{ availableZhNongZhi }}</text>
        </view>
        <view class="overview-grid">
          <view class="overview-mini">
            <text class="overview-value small">{{ inventoryCount }}</text>
            <text class="overview-label">虚拟作物</text>
            <text class="overview-desc">可兑换农产品</text>
          </view>
          <view class="overview-mini">
            <text class="overview-value small">{{ mineSummary }}</text>
            <text class="overview-label">矿产</text>
            <text class="overview-desc">可兑换金银</text>
          </view>
        </view>
      </view>

      <view class="progress-card">
        <view class="progress-text-row">
          <text>今日任务进度</text>
          <text>已完成 {{ completedTaskCount }}/{{ tasks.length }} 个任务</text>
        </view>
        <view class="progress-track">
          <view class="aid-progress-fill" :style="{ width: taskProgress + '%' }"></view>
        </view>
      </view>

      <view class="aid-grid">
        <view
          v-for="feature in aidFeatures"
          :key="feature.id"
          class="aid-feature-card"
          @tap="handleFeatureTap(feature.id)"
        >
          <view class="feature-symbol" :class="feature.id">
            <text>{{ feature.symbol }}</text>
          </view>
          <text class="feature-name">{{ feature.name }}</text>
        </view>
      </view>

      <view class="quick-task-section">
        <view class="section-header">
          <text class="section-title">任务大厅</text>
          <text class="section-desc">今日完成 {{ todayAdCount }} 次广告任务</text>
        </view>
        <view class="quick-task-card" @tap="startQuickTask">
          <view class="task-info">
            <view class="task-icon letter-icon">AD</view>
            <view class="task-text">
              <text class="task-title">观看激励广告</text>
              <text class="task-reward">完成得 1 助农值，收益进入冻结期</text>
            </view>
          </view>
          <view class="task-btn">
            <text>去完成</text>
          </view>
        </view>
        <view class="frequency-info">
          <text>频率限制：1分钟3条 · 1小时30条 · 1天200条</text>
        </view>
      </view>

      <view class="task-category-section">
        <view class="category-tabs">
          <view
            v-for="cat in categories"
            :key="cat.id"
            :class="['category-tab', { active: activeCategory === cat.id }]"
            @tap="activeCategory = cat.id"
          >
            <text class="cat-name">{{ cat.name }}</text>
          </view>
        </view>

        <view class="task-list">
          <view
            v-for="task in filteredTasks"
            :key="task.id"
            :class="['task-item', { completed: task.completed }]"
            @tap="handleTaskClick(task)"
          >
            <view class="task-left">
              <view :class="['task-icon-wrap', task.completed ? 'done' : 'pending']">
                <text>{{ task.completed ? '✓' : '•' }}</text>
              </view>
              <view class="task-content">
                <text class="task-title">{{ task.title }}</text>
                <text class="task-desc">{{ task.desc }}</text>
                <text class="task-reward">奖励：+{{ task.reward }}助农值</text>
              </view>
            </view>
            <view :class="['task-action', task.completed ? 'done' : '']">
              <text>{{ task.completed ? '已完成' : '去完成' }}</text>
            </view>
          </view>
          <view v-if="filteredTasks.length === 0" class="empty-state">
            <text class="empty-state-text">暂无此类任务</text>
          </view>
        </view>
      </view>

      <view class="bottom-space"></view>
    </scroll-view>

    <view v-if="showAdModal" class="ad-modal">
      <view class="ad-content">
        <view class="ad-header">
          <text class="ad-title">观看广告获取助农值</text>
        </view>
        <view class="ad-player">
          <view class="ad-placeholder">
            <text class="ad-icon">AD</text>
            <text class="ad-text">广告播放中...</text>
          </view>
          <view class="ad-progress">
            <view class="progress-bar">
              <view class="progress-fill" :style="{ width: adProgress + '%' }"></view>
            </view>
            <text class="progress-text">{{ Math.ceil(adTimeLeft / 1000) }}秒</text>
          </view>
        </view>
        <view class="ad-reward-info">
          <text>完成后获得：</text>
          <text class="reward-value">1 助农值</text>
        </view>
        <view v-if="showSkipBtn" class="skip-btn" @tap="skipAd">
          <text>跳过广告</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { getUserData, getTaskList, canWatchAd, recordAdWatch, addZhNongZhi } from '@/utils/index.js'

export default {
  data() {
    return {
      userData: {},
      todayAdCount: 0,
      activeCategory: 'daily',
      showAdModal: false,
      adProgress: 0,
      adTimeLeft: 15000,
      showSkipBtn: false,
      adTimer: null,
      progressTimer: null,
      skipTimer: null,
      aidFeatures: [
        { id: 'produce', name: '农产品兑换', symbol: '农' },
        { id: 'metal', name: '金银兑换', symbol: '金' },
        { id: 'daily', name: '每日任务', symbol: '日' },
        { id: 'hall', name: '任务大厅', symbol: '任' },
        { id: 'pay', name: '生活缴费', symbol: '缴' },
        { id: 'freight', name: '运费抵扣', symbol: '抵' },
        { id: 'box', name: '助农盲盒', symbol: '盒' },
        { id: 'public', name: '助农公示', symbol: '示' }
      ],
      categories: [
        { id: 'daily', name: '日常任务' },
        { id: 'growth', name: '成长任务' },
        { id: 'event', name: '活动任务' }
      ],
      tasks: []
    }
  },

  computed: {
    availableZhNongZhi() {
      return this.userData.zhNongZhi || 0
    },
    frozenZhNongZhi() {
      return this.userData.frozenZhNongZhi || 0
    },
    inventoryCount() {
      return (this.userData.inventory || []).reduce((sum, item) => sum + (item.count || item.amount || 0), 0)
    },
    mineSummary() {
      const silver = this.userData.silver || 20
      const goldMine = this.userData.goldMine || 5
      return `${silver}银 ${goldMine}金`
    },
    completedTaskCount() {
      return this.tasks.filter(task => task.completed).length
    },
    taskProgress() {
      if (!this.tasks.length) return 0
      return Math.round((this.completedTaskCount / this.tasks.length) * 100)
    },
    filteredTasks() {
      return this.tasks.filter(t => t.type === this.activeCategory)
    }
  },

  onLoad() {
    this.loadData()
  },

  onShow() {
    this.loadData()
  },

  onUnload() {
    this.clearAllTimers()
  },

  methods: {
    loadData() {
      this.userData = getUserData()
      this.todayAdCount = this.userData.todayAdCount || 0
      this.tasks = getTaskList()
    },

    startQuickTask() {
      const result = canWatchAd()
      if (!result.can) {
        uni.showToast({ title: result.reason, icon: 'none' })
        return
      }
      this.showAdModal = true
      this.adProgress = 0
      this.adTimeLeft = 15000
      this.showSkipBtn = false

      this.skipTimer = setTimeout(() => { this.showSkipBtn = true }, 3000)

      this.progressTimer = setInterval(() => {
        this.adProgress = ((15000 - this.adTimeLeft) / 15000) * 100
      }, 100)

      this.adTimer = setInterval(() => {
        this.adTimeLeft -= 1000
        if (this.adTimeLeft <= 0) this.completeAd()
      }, 1000)
    },

    skipAd() {
      this.completeAd()
    },

    completeAd() {
      this.clearAllTimers()
      this.showAdModal = false
      recordAdWatch()
      addZhNongZhi(1, 'task', 'youliang')
      this.loadData()
      uni.showToast({ title: '获得1助农值', icon: 'success' })
    },

    clearAllTimers() {
      if (this.adTimer) { clearInterval(this.adTimer); this.adTimer = null }
      if (this.progressTimer) { clearInterval(this.progressTimer); this.progressTimer = null }
      if (this.skipTimer) { clearTimeout(this.skipTimer); this.skipTimer = null }
    },

    handleTaskClick(task) {
      if (task.completed) {
        uni.showToast({ title: '任务已完成', icon: 'none' })
        return
      }
      if (task.title.includes('广告')) {
        this.startQuickTask()
      } else {
        uni.showToast({ title: '请前往对应页面完成', icon: 'none' })
      }
    },

    handleFeatureTap(id) {
      if (id === 'pay') {
        uni.navigateTo({ url: '/pages/pay/pay' })
        return
      }

      if (id === 'daily' || id === 'hall') {
        this.activeCategory = 'daily'
        return
      }

      uni.showToast({ title: '功能正在打磨中', icon: 'none' })
    }
  }
}
</script>

<style lang="scss">
.task-container {
  min-height: 100vh;
  background: #f9faf3;
  padding-bottom: 120rpx;
}

.task-header {
  padding: calc(var(--status-bar-height, 44px) + 36rpx) 40rpx 28rpx;
  display: flex;
  flex-direction: column;
  background: #f9faf3;
}

.header-title {
  font-size: 44rpx;
  font-weight: bold;
  color: #333333;
}

.header-subtitle {
  margin-top: 10rpx;
  font-size: 24rpx;
  color: #999999;
}

.aid-content {
  height: calc(100vh - var(--status-bar-height, 44px) - 112rpx);
  padding: 0 30rpx;
  box-sizing: border-box;
}

.asset-overview-card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 30rpx;
  box-shadow: 0 8rpx 28rpx rgba(63, 104, 57, 0.08);
}

.overview-row,
.overview-grid,
.progress-text-row,
.aid-grid {
  display: flex;
}

.overview-row {
  justify-content: space-between;
  align-items: center;
}

.overview-row.primary {
  padding-bottom: 26rpx;
  border-bottom: 2rpx solid #f1f3ed;
}

.overview-grid {
  gap: 20rpx;
  margin-top: 24rpx;
}

.overview-mini {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.overview-label {
  display: block;
  font-size: 26rpx;
  font-weight: 600;
  color: #333333;
}

.overview-desc {
  display: block;
  margin-top: 6rpx;
  font-size: 22rpx;
  color: #999999;
}

.overview-value {
  font-size: 56rpx;
  line-height: 68rpx;
  font-weight: 800;
  color: #4CAF50;
}

.overview-value.small {
  font-size: 36rpx;
  line-height: 44rpx;
}

.progress-card {
  margin-top: 24rpx;
  padding: 24rpx;
  border-radius: 24rpx;
  background: #ffffff;
  box-shadow: 0 8rpx 28rpx rgba(63, 104, 57, 0.06);
}

.progress-text-row {
  justify-content: space-between;
  font-size: 24rpx;
  color: #333333;
}

.progress-track {
  height: 18rpx;
  margin-top: 18rpx;
  border-radius: 999rpx;
  overflow: hidden;
  background: #eef2ea;
}

.aid-progress-fill {
  height: 100%;
  border-radius: 999rpx;
  background: #4CAF50;
}

.aid-grid {
  flex-wrap: wrap;
  gap: 20rpx;
  margin-top: 24rpx;
}

.aid-feature-card {
  width: calc((100% - 20rpx) / 2);
  min-height: 150rpx;
  padding: 24rpx;
  box-sizing: border-box;
  border-radius: 24rpx;
  background: #ffffff;
  box-shadow: 0 8rpx 28rpx rgba(63, 104, 57, 0.06);
  display: flex;
  align-items: center;
  gap: 18rpx;
}

.aid-feature-card:active,
.quick-task-card:active,
.task-item:active,
.category-tab:active {
  transform: scale(0.98);
}

.feature-symbol {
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

.feature-name {
  flex: 1;
  font-size: 28rpx;
  font-weight: 600;
  color: #333333;
}

.ad-count {
  background: rgba(255, 255, 255, 0.2);
  padding: 12rpx 24rpx;
  border-radius: 30rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.count-num {
  font-size: 32rpx;
  font-weight: bold;
  color: #fff;
}

.count-label {
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.8);
}

.stats-section {
  padding: 0 30rpx;
  margin-top: -20rpx;
}

.stats-card {
  background: #fff;
  border-radius: 24rpx;
  padding: 30rpx;
  display: flex;
  justify-content: space-around;
  align-items: center;
  box-shadow: 0 8rpx 28rpx rgba(63, 104, 57, 0.08);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-value {
  font-size: 36rpx;
  font-weight: bold;
  color: #3f6839;
}

.stat-label {
  font-size: 22rpx;
  color: #999;
  margin-top: 8rpx;
}

.stat-divider {
  width: 2rpx;
  height: 56rpx;
  background: #eee;
}

.quick-task-section {
  padding: 28rpx 0 0;
}

.section-header {
  margin-bottom: 16rpx;
  display: flex;
  align-items: baseline;
  gap: 12rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333333;
}

.section-desc {
  font-size: 24rpx;
  color: #999;
}

.quick-task-card {
  background: #ffffff;
  border-radius: 24rpx;
  padding: 30rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 2rpx solid rgba(63, 104, 57, 0.15);
  &:active { transform: scale(0.98); }
}

.task-info { display: flex; align-items: center; min-width: 0; }
.task-icon {
  width: 72rpx;
  height: 72rpx;
  border-radius: 20rpx;
  background: rgba(76, 175, 80, 0.12);
  color: #4CAF50;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  font-weight: 800;
  margin-right: 20rpx;
}
.task-text { display: flex; flex-direction: column; }
.task-title { font-size: 28rpx; font-weight: bold; color: #333; margin-bottom: 8rpx; }
.task-reward { font-size: 24rpx; color: #3f6839; }

.task-btn {
  background: #4CAF50;
  padding: 16rpx 32rpx;
  border-radius: 30rpx;
  text { font-size: 26rpx; font-weight: bold; color: #fff; }
}

.frequency-info {
  margin-top: 12rpx;
  padding-left: 8rpx;
  text { font-size: 22rpx; color: #999; }
}

.task-category-section {
  padding: 28rpx 0 0;
}

.category-tabs {
  display: flex;
  gap: 16rpx;
  margin-bottom: 20rpx;
}

.category-tab {
  flex: 1;
  background: #fff;
  border-radius: 999rpx;
  padding: 18rpx 16rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.04);
  transition: all 0.2s;
  &.active {
    background: #4CAF50;
    .cat-name { color: #fff; }
  }
}

.cat-name { font-size: 22rpx; color: #666; }

.task-list {
  min-height: 260rpx;
}

.task-item {
  background: #fff;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 16rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.04);
  &.completed { opacity: 0.6; }
  &:active { transform: scale(0.99); }
}

.task-left { display: flex; align-items: center; flex: 1; }
.task-icon-wrap {
  width: 64rpx;
  height: 64rpx;
  border-radius: 18rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  margin-right: 16rpx;
  &.pending { background: rgba(63, 104, 57, 0.08); }
  &.done { background: rgba(63, 104, 57, 0.04); }
}

.task-content { flex: 1; }
.task-title { font-size: 28rpx; font-weight: bold; color: #333; display: block; margin-bottom: 4rpx; }
.task-desc { font-size: 22rpx; color: #999; display: block; margin-bottom: 8rpx; }
.task-reward { font-size: 22rpx; color: #3f6839; }

.task-action {
  padding: 10rpx 20rpx;
  border-radius: 24rpx;
  background: rgba(63, 104, 57, 0.08);
  text { font-size: 22rpx; color: #3f6839; font-weight: bold; }
  &.done {
    background: transparent;
    text { color: #999; font-weight: normal; }
  }
}

.list-bottom { height: 20rpx; }

/* 广告弹窗 */
.ad-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 40rpx;
}

.ad-content {
  background: #fff;
  border-radius: 30rpx;
  width: 100%;
  max-width: 600rpx;
  overflow: hidden;
  animation: popIn 0.3s ease;
}

@keyframes popIn {
  from { transform: scale(0.9); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}

.ad-header {
  background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
  padding: 30rpx;
  text-align: center;
}

.ad-title { font-size: 32rpx; font-weight: bold; color: #fff; }

.ad-player { padding: 40rpx; }

.ad-placeholder {
  background: #1a1a1a;
  border-radius: 20rpx;
  height: 300rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin-bottom: 20rpx;
}

.ad-icon { font-size: 72rpx; margin-bottom: 16rpx; }
.ad-text { font-size: 26rpx; color: #999; }

.ad-progress { display: flex; align-items: center; gap: 16rpx; }

.progress-bar {
  flex: 1;
  height: 10rpx;
  background: #eee;
  border-radius: 5rpx;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #3f6839 0%, #5a8a5a 100%);
  border-radius: 5rpx;
}

.progress-text { font-size: 24rpx; color: #666; width: 70rpx; text-align: right; }

.ad-reward-info {
  padding: 0 40rpx 20rpx;
  text-align: center;
  font-size: 26rpx;
  color: #666;
  .reward-value { font-size: 30rpx; font-weight: bold; color: #3f6839; margin-left: 8rpx; }
}

.skip-btn {
  margin: 0 40rpx 30rpx;
  background: #3f6839;
  padding: 20rpx;
  border-radius: 40rpx;
  text-align: center;
  text { font-size: 28rpx; font-weight: bold; color: #fff; }
  &:active { opacity: 0.85; }
}

.bottom-space { height: 30rpx; }
</style>
