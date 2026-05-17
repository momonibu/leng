<script>
import { unlockZhNongZhi } from '@/utils/index.js'

export default {
  onLaunch: function() {
    this.initUserData()
    this.checkUpdate()
  },

  onShow: function() {
    const unlocked = unlockZhNongZhi()
    if (unlocked > 0) {
      uni.showToast({ title: `${unlocked} 助农值已解冻`, icon: 'none' })
    }
  },

  onHide: function() {},

  methods: {
    initUserData() {
      const userData = uni.getStorageSync('userData')
      if (!userData) {
        const defaultData = {
          zhNongZhi: 0,
          frozenZhNongZhi: 0,
          frozenDetails: [],
          gold: 300,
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
        }
        uni.setStorageSync('userData', defaultData)
      }
    },

    checkUpdate() {
      if (uni.getUpdateManager) {
        const updateManager = uni.getUpdateManager()
        updateManager.onUpdateReady(() => {
          uni.showModal({
            title: '更新提示',
            content: '新版本已准备好，是否重启应用？',
            success: (res) => {
              if (res.confirm) updateManager.applyUpdate()
            }
          })
        })
      }
    }
  }
}
</script>

<style lang="scss">
/**
 * 全局样式配置
 * 定义页面基础样式和字体设置
 */
page {
  background-color: #f9faf3;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  font-size: 28rpx;
  line-height: 1.5;
}

.container {
  min-height: 100vh;
  background-color: #f9faf3;
}

/* 按钮 */
.btn {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 40rpx;
  padding: 20rpx 40rpx;
  font-size: 28rpx;
  font-weight: bold;
  transition: all 0.1s ease;

  &:active {
    opacity: 0.85;
    transform: scale(0.98);
  }
}

.btn-primary {
  background: linear-gradient(135deg, #3f6839 0%, #5a8a5a 100%);
  color: #fff;
}

.btn-secondary {
  background: rgba(63, 104, 57, 0.1);
  color: #3f6839;
  border: 2rpx solid rgba(63, 104, 57, 0.2);
}

/* 卡片 */
.card {
  background: #fff;
  border-radius: 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
}

/* 文本 */
.text-primary { color: #3f6839; }
.text-secondary { color: #666; }
.text-muted { color: #999; }

/* 通用空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60rpx 40rpx;
}

.empty-state-icon {
  font-size: 80rpx;
  margin-bottom: 20rpx;
  opacity: 0.6;
}

.empty-state-text {
  font-size: 28rpx;
  color: #999;
}

.empty-state-hint {
  font-size: 24rpx;
  color: #bbb;
  margin-top: 10rpx;
}

/* 骨架屏 */
.skeleton {
  background: linear-gradient(90deg, #e8e9e2 25%, #f3f4ed 50%, #e8e9e2 75%);
  background-size: 200% 100%;
  animation: skeleton-loading 1.5s ease-in-out infinite;
  border-radius: 8rpx;
}

@keyframes skeleton-loading {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* 通用页面过渡 */
.page-fade-in {
  animation: pageFadeIn 0.25s ease;
}

@keyframes pageFadeIn {
  from { opacity: 0; transform: translateY(10rpx); }
  to { opacity: 1; transform: translateY(0); }
}

/* 清除浮动 */
.clearfix::after {
  content: '';
  display: table;
  clear: both;
}
</style>
