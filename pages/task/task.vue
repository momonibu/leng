<template>
  <view class="task-container page-fade-in">
    <!-- 顶部导航栏 -->
    <view class="task-header">
      <view class="header-left">
        <text class="header-title">📺 任务大厅</text>
      </view>
      <view class="header-right">
        <view class="ad-count">
          <text class="count-num">{{ todayAdCount }}</text>
          <text class="count-label">今日完成</text>
        </view>
      </view>
    </view>

    <!-- 统计卡片 -->
    <view class="stats-section">
      <view class="stats-card">
        <view class="stat-item">
          <text class="stat-value">{{ userData.adCount || 0 }}</text>
          <text class="stat-label">累计完成</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-item">
          <text class="stat-value">{{ availableZhNongZhi }}</text>
          <text class="stat-label">可用助农值</text>
        </view>
        <view class="stat-divider"></view>
        <view class="stat-item">
          <text class="stat-value">{{ frozenZhNongZhi }}</text>
          <text class="stat-label">冻结中</text>
        </view>
      </view>
    </view>

    <!-- 快速任务 -->
    <view class="quick-task-section">
      <view class="section-header">
        <text class="section-title">⚡ 快速任务</text>
        <text class="section-desc">观看广告快速获取助农值</text>
      </view>
      <view class="quick-task-card" @click="startQuickTask">
        <view class="task-info">
          <view class="task-icon">📺</view>
          <view class="task-text">
            <text class="task-title">观看广告</text>
            <text class="task-reward">获得 1 助农值</text>
          </view>
        </view>
        <view class="task-btn">
          <text>立即开始</text>
        </view>
      </view>
      <view class="frequency-info">
        <text>频率限制：1分钟3条 · 1小时30条 · 1天200条</text>
      </view>
    </view>

    <!-- 任务分类 -->
    <view class="task-category-section">
      <view class="category-tabs">
        <view
          v-for="cat in categories"
          :key="cat.id"
          :class="['category-tab', { active: activeCategory === cat.id }]"
          @click="activeCategory = cat.id"
        >
          <text class="cat-icon">{{ cat.icon }}</text>
          <text class="cat-name">{{ cat.name }}</text>
        </view>
      </view>

      <scroll-view class="task-list" scroll-y>
        <view
          v-for="task in filteredTasks"
          :key="task.id"
          :class="['task-item', { completed: task.completed }]"
          @click="handleTaskClick(task)"
        >
          <view class="task-left">
            <view :class="['task-icon-wrap', task.completed ? 'done' : 'pending']">
              <text>{{ task.completed ? '✅' : '📝' }}</text>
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
          <text class="empty-state-icon">📋</text>
          <text class="empty-state-text">暂无此类任务</text>
        </view>
        <view class="list-bottom"></view>
      </scroll-view>
    </view>

    <!-- 广告弹窗 -->
    <view v-if="showAdModal" class="ad-modal">
      <view class="ad-content">
        <view class="ad-header">
          <text class="ad-title">观看广告获取助农值</text>
        </view>
        <view class="ad-player">
          <view class="ad-placeholder">
            <text class="ad-icon">📺</text>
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
        <view v-if="showSkipBtn" class="skip-btn" @click="skipAd">
          <text>跳过广告</text>
        </view>
      </view>
    </view>

    <view class="bottom-space"></view>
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
      categories: [
        { id: 'daily', name: '日常任务', icon: '📅' },
        { id: 'growth', name: '成长任务', icon: '🌱' },
        { id: 'event', name: '活动任务', icon: '🎁' }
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
  background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
  padding: 60rpx 30rpx 30rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #fff;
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
  padding: 24rpx 30rpx;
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
  color: #1a1c18;
}

.section-desc {
  font-size: 24rpx;
  color: #999;
}

.quick-task-card {
  background: linear-gradient(135deg, #f0f8f0 0%, #e0f0e0 100%);
  border-radius: 20rpx;
  padding: 30rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 2rpx solid rgba(63, 104, 57, 0.15);
  &:active { transform: scale(0.98); }
}

.task-info { display: flex; align-items: center; }
.task-icon { font-size: 52rpx; margin-right: 20rpx; }
.task-text { display: flex; flex-direction: column; }
.task-title { font-size: 28rpx; font-weight: bold; color: #333; margin-bottom: 8rpx; }
.task-reward { font-size: 24rpx; color: #3f6839; }

.task-btn {
  background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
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
  padding: 0 30rpx;
}

.category-tabs {
  display: flex;
  gap: 16rpx;
  margin-bottom: 20rpx;
}

.category-tab {
  flex: 1;
  background: #fff;
  border-radius: 40rpx;
  padding: 18rpx 16rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.04);
  transition: all 0.2s;
  &.active {
    background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
    .cat-name { color: #fff; }
  }
  &:active { transform: scale(0.95); }
}

.cat-icon { font-size: 32rpx; margin-bottom: 4rpx; }
.cat-name { font-size: 22rpx; color: #666; }

.task-list {
  height: calc(100vh - 680rpx);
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
  border-radius: 50%;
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
