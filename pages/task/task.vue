<template>
  <!-- 任务页面容器 -->
  <view class="task-container">
    <!-- 顶部导航栏 -->
    <view class="task-header">
      <view class="header-bg"></view>
      <view class="header-content">
        <text class="header-title">📺 任务大厅</text>
        <view class="header-right">
          <view class="ad-count">
            <text class="count-num">{{ todayAdCount }}</text>
            <text class="count-label">今日完成</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 任务统计卡片 -->
    <view class="stats-section">
      <view class="stats-card">
        <view class="stat-item">
          <text class="stat-value">{{ userData.adCount }}</text>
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

    <!-- 快速任务入口 -->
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
        <text class="frequency-label">频率限制：</text>
        <text class="frequency-value">1分钟3条 · 1小时30条 · 1天200条</text>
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
          <text>{{ cat.icon }}</text>
          <text>{{ cat.name }}</text>
        </view>
      </view>

      <!-- 任务列表 -->
      <scroll-view class="task-list" scroll-y>
        <view 
          v-for="task in filteredTasks" 
          :key="task.id" 
          :class="['task-item', { completed: task.completed }]"
          @click="handleTaskClick(task)"
        >
          <view class="task-icon-wrapper">
            <text>{{ task.completed ? '✅' : '📝' }}</text>
          </view>
          <view class="task-content">
            <text class="task-title">{{ task.title }}</text>
            <text class="task-desc">{{ task.desc }}</text>
            <view class="task-footer">
              <text class="task-reward">奖励：+{{ task.reward }}助农值</text>
            </view>
          </view>
          <view class="task-action">
            <text v-if="task.completed">已完成</text>
            <text v-else class="go-btn">去完成</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 广告观看弹窗 -->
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

    <!-- 底部占位 -->
    <view class="bottom-space"></view>
  </view>
</template>

<script>
/**
 * Task Page - 任务页面
 * 功能：广告任务大厅、快速任务、任务分类展示
 */
import { getUserData, saveUserData, getTaskList, canWatchAd, recordAdWatch, addZhNongZhi } from '@/utils/index.js'

export default {
  data() {
    return {
      userData: {},
      todayAdCount: 0,
      activeCategory: 'daily',
      showAdModal: false,
      adProgress: 0,
      adTimeLeft: 15000, // 15秒广告
      showSkipBtn: false,
      adTimer: null,
      progressTimer: null,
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
    this.clearTimers()
  },
  
  methods: {
    /**
     * 加载数据
     */
    loadData() {
      this.userData = getUserData()
      this.todayAdCount = this.userData.todayAdCount || 0
      this.tasks = getTaskList()
    },
    
    /**
     * 开始快速任务
     */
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
      
      // 3秒后显示跳过按钮
      setTimeout(() => {
        this.showSkipBtn = true
      }, 3000)
      
      // 广告进度计时
      this.progressTimer = setInterval(() => {
        this.adProgress = ((15000 - this.adTimeLeft) / 15000) * 100
      }, 100)
      
      // 广告倒计时
      this.adTimer = setInterval(() => {
        this.adTimeLeft -= 1000
        if (this.adTimeLeft <= 0) {
          this.completeAd()
        }
      }, 1000)
    },
    
    /**
     * 跳过广告
     */
    skipAd() {
      this.completeAd()
    },
    
    /**
     * 完成广告
     */
    completeAd() {
      this.clearTimers()
      this.showAdModal = false
      
      // 记录广告观看
      recordAdWatch()
      
      // 添加助农值（冻结状态，根据平台设置解冻时间）
      // 这里默认使用优量汇平台，7天解冻
      addZhNongZhi(1, 'task', 'youliang')
      
      // 更新数据
      this.loadData()
      
      uni.showToast({ title: '获得1助农值', icon: 'success' })
    },
    
    /**
     * 清除计时器
     */
    clearTimers() {
      if (this.adTimer) {
        clearInterval(this.adTimer)
        this.adTimer = null
      }
      if (this.progressTimer) {
        clearInterval(this.progressTimer)
        this.progressTimer = null
      }
    },
    
    /**
     * 处理任务点击
     */
    handleTaskClick(task) {
      if (task.completed) {
        uni.showToast({ title: '任务已完成', icon: 'none' })
        return
      }
      
      // 如果是观看广告类任务，直接开始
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
/**
 * 任务页面样式
 */
.task-container {
  min-height: 100vh;
  background: #f5f6f0;
  padding-bottom: 120rpx;
}

/**
 * 顶部导航栏
 */
.task-header {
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
  background: linear-gradient(135deg, #ffb74d 0%, #ffa726 100%);
}

.header-content {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #fff;
}

.header-right {
  display: flex;
  align-items: center;
}

.ad-count {
  background: rgba(255, 255, 255, 0.25);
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

/**
 * 统计卡片
 */
.stats-section {
  padding: 0 30rpx;
  margin-top: -20rpx;
}

.stats-card {
  background: #fff;
  border-radius: 20rpx;
  padding: 30rpx;
  display: flex;
  justify-content: space-around;
  align-items: center;
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.06);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.stat-value {
  font-size: 40rpx;
  font-weight: bold;
  color: #3f6839;
}

.stat-label {
  font-size: 24rpx;
  color: #999;
  margin-top: 8rpx;
}

.stat-divider {
  width: 2rpx;
  height: 60rpx;
  background: #eee;
}

/**
 * 快速任务区域
 */
.quick-task-section {
  padding: 30rpx;
}

.section-header {
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 34rpx;
  font-weight: bold;
  color: #2d3436;
  display: block;
}

.section-desc {
  font-size: 26rpx;
  color: #999;
}

.quick-task-card {
  background: linear-gradient(135deg, #fff8f0 0%, #ffe8d0 100%);
  border-radius: 20rpx;
  padding: 30rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 2rpx solid rgba(255, 183, 77, 0.3);
  
  &:active {
    transform: scale(0.98);
  }
}

.task-info {
  display: flex;
  align-items: center;
}

.task-icon {
  font-size: 56rpx;
  margin-right: 20rpx;
}

.task-text {
  display: flex;
  flex-direction: column;
}

.task-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 8rpx;
}

.task-reward {
  font-size: 26rpx;
  color: #7d562d;
}

.task-btn {
  background: linear-gradient(135deg, #ffb74d 0%, #ffa726 100%);
  padding: 16rpx 32rpx;
  border-radius: 30rpx;
  
  text {
    font-size: 26rpx;
    font-weight: bold;
    color: #fff;
  }
}

.frequency-info {
  display: flex;
  align-items: center;
  margin-top: 15rpx;
  padding-left: 15rpx;
}

.frequency-label {
  font-size: 24rpx;
  color: #999;
}

.frequency-value {
  font-size: 24rpx;
  color: #666;
  margin-left: 10rpx;
}

/**
 * 任务分类区域
 */
.task-category-section {
  padding: 0 30rpx;
}

.category-tabs {
  display: flex;
  gap: 20rpx;
  margin-bottom: 20rpx;
}

.category-tab {
  flex: 1;
  background: #fff;
  border-radius: 40rpx;
  padding: 20rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.04);
  transition: all 0.3s;
  
  &.active {
    background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
    
    text {
      color: #fff;
    }
  }
  
  text:first-child {
    font-size: 36rpx;
    margin-bottom: 8rpx;
  }
  
  text:last-child {
    font-size: 24rpx;
    color: #666;
  }
  
  &:active {
    transform: scale(0.95);
  }
}

/**
 * 任务列表
 */
.task-list {
  height: calc(100vh - 680rpx);
}

.task-item {
  background: #fff;
  border-radius: 20rpx;
  padding: 25rpx;
  margin-bottom: 20rpx;
  display: flex;
  align-items: center;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.04);
  
  &.completed {
    opacity: 0.6;
  }
  
  &:active {
    transform: scale(0.99);
  }
}

.task-icon-wrapper {
  width: 70rpx;
  height: 70rpx;
  background: rgba(63, 104, 57, 0.1);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36rpx;
  margin-right: 20rpx;
}

.task-content {
  flex: 1;
}

.task-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  display: block;
  margin-bottom: 8rpx;
}

.task-desc {
  font-size: 24rpx;
  color: #999;
  display: block;
  margin-bottom: 12rpx;
}

.task-footer {
  display: flex;
}

.task-reward {
  font-size: 24rpx;
  color: #3f6839;
}

.task-action {
  padding: 12rpx 24rpx;
  border-radius: 25rpx;
  background: rgba(63, 104, 57, 0.1);
  
  text {
    font-size: 24rpx;
    color: #3f6839;
    font-weight: bold;
  }
  
  .go-btn {
    color: #3f6839;
  }
}

/**
 * 广告弹窗
 */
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
}

.ad-header {
  background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
  padding: 30rpx;
  text-align: center;
}

.ad-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #fff;
}

.ad-player {
  padding: 40rpx;
}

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

.ad-icon {
  font-size: 80rpx;
  margin-bottom: 20rpx;
}

.ad-text {
  font-size: 28rpx;
  color: #666;
}

.ad-progress {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.progress-bar {
  flex: 1;
  height: 12rpx;
  background: #eee;
  border-radius: 6rpx;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #3f6839 0%, #5a8a5a 100%);
  border-radius: 6rpx;
  transition: width 0.1s linear;
}

.progress-text {
  font-size: 26rpx;
  color: #666;
  width: 80rpx;
  text-align: right;
}

.ad-reward-info {
  padding: 0 40rpx 20rpx;
  text-align: center;
  
  text:first-child {
    font-size: 26rpx;
    color: #666;
  }
  
  .reward-value {
    font-size: 32rpx;
    font-weight: bold;
    color: #3f6839;
    margin-left: 10rpx;
  }
}

.skip-btn {
  margin: 0 40rpx 30rpx;
  background: #3f6839;
  padding: 20rpx;
  border-radius: 40rpx;
  text-align: center;
  
  text {
    font-size: 28rpx;
    font-weight: bold;
    color: #fff;
  }
  
  &:active {
    opacity: 0.85;
  }
}

.bottom-space {
  height: 30rpx;
}
</style>