<script>
/**
 * App.vue - 应用入口文件
 * 管理应用全局生命周期和样式
 */
export default {
  /**
   * 应用启动时触发
   * 初始化用户数据、检查登录状态等
   */
  onLaunch: function() {
    console.log('App Launch')
    this.initUserData()
  },
  
  /**
   * 应用显示时触发
   * 可用于刷新数据等操作
   */
  onShow: function() {
    console.log('App Show')
  },
  
  /**
   * 应用隐藏时触发
   */
  onHide: function() {
    console.log('App Hide')
  },
  
  /**
   * 初始化用户数据
   * 如果本地存储中没有用户数据，则创建默认数据
   */
  initUserData() {
    const userData = uni.getStorageSync('userData')
    if (!userData) {
      const defaultData = {
        zhNongZhi: 0,           // 可用助农值
        frozenZhNongZhi: 0,     // 冻结中助农值
        frozenDetails: [],       // 冻结明细
        gold: 0,                // 金币数量
        level: 1,               // 用户等级
        exp: 0,                 // 经验值
        inventory: [],          // 背包物品
        farmLand: [],           // 农田数据
        animals: [],            // 动物数据
        harvestCount: 0,        // 收获次数
        adCount: 0,             // 广告完成总数
        todayAdCount: 0,        // 今日广告完成数
        inviteCount: 0,         // 邀请人数
        totalInviteReward: 0    // 邀请奖励总额
      }
      uni.setStorageSync('userData', defaultData)
    }
  }
}
</script>

<style>
/**
 * 全局样式配置
 * 定义页面基础样式和字体设置
 */
page {
  /* 页面背景色 - 淡绿色系，符合农场主题 */
  background-color: #f5f6f0;
  /* 字体设置 - 使用系统字体，保证跨平台兼容性 */
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  /* 默认字体大小 */
  font-size: 28rpx;
  /* 行高 */
  line-height: 1.5;
}

/**
 * 通用容器样式
 */
.container {
  min-height: 100vh;
  background-color: #f5f6f0;
}

/**
 * 通用按钮样式
 */
.btn {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 40rpx;
  padding: 20rpx 40rpx;
  font-size: 28rpx;
  font-weight: bold;
  transition: all 0.3s ease;
  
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

/**
 * 通用卡片样式
 */
.card {
  background: #fff;
  border-radius: 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
}

/**
 * 通用文本样式
 */
.text-primary {
  color: #3f6839;
}

.text-secondary {
  color: #666;
}

.text-muted {
  color: #999;
}

/**
 * 清除浮动
 */
.clearfix::after {
  content: '';
  display: table;
  clear: both;
}
</style>