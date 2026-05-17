<template>
  <view class="fish-page">
    <view class="game-header">
      <view class="back-btn" @tap="goBack"><text>‹</text></view>
      <view class="header-copy">
        <text class="header-title">我的渔场</text>
        <text class="header-subtitle">放鱼苗、喂饲料、成熟后钓鱼</text>
      </view>
      <view class="header-chip"><text>{{ todayFish }}/20</text></view>
    </view>

    <view class="fish-hud">
      <view><text class="hud-value">{{ fishTotal }}</text><text class="hud-label">我的鱼</text></view>
      <view><text class="hud-value">{{ readyCount }}</text><text class="hud-label">可钓鱼塘</text></view>
      <view><text class="hud-value">{{ userData.gold || 0 }}</text><text class="hud-label">金币</text></view>
    </view>

    <scroll-view class="fish-scroll" scroll-y :show-scrollbar="false">
      <view class="pond-scene">
        <view class="water-shine shine-a"></view>
        <view class="water-shine shine-b"></view>
        <view class="reed reed-a"></view>
        <view class="reed reed-b"></view>
        <view class="dock"></view>
        <view
          v-for="pond in ponds"
          :key="pond.id"
          class="pond-cell"
          :class="{ ready: pond.ready, feeding: pond.feeding, caught: pond.caught }"
          @tap="handlePondTap(pond.id)"
        >
          <view class="pond-water"></view>
          <view class="pond-ripple"></view>
          <view v-if="!pond.fish" class="empty-pond"><text>投苗</text></view>
          <view v-else class="fish-css" :class="[pond.fish.kind, { ready: pond.ready }]">
            <view class="fish-body"></view>
            <view class="fish-tail"></view>
            <view class="fish-eye"></view>
          </view>
          <view v-if="pond.fish" class="pond-progress">
            <view :style="{ width: pond.progress + '%' }"></view>
          </view>
          <text v-if="pond.fish" class="pond-label">{{ pond.ready ? '可钓' : pond.progress + '%' }}</text>
          <view v-if="pond.caught" class="hook-line"><view></view></view>
        </view>
      </view>

      <view class="tool-panel">
        <view
          v-for="tool in tools"
          :key="tool.id"
          class="tool-btn"
          :class="{ active: activeTool === tool.id }"
          @tap="activeTool = tool.id"
        >
          <text class="tool-symbol">{{ tool.symbol }}</text>
          <text class="tool-name">{{ tool.name }}</text>
        </view>
      </view>

      <view class="catch-card">
        <text class="section-title">钓鱼记录</text>
        <view v-if="records.length === 0" class="empty-record">鱼塘成熟后切换“钓鱼”，就能收获金币和库存鱼</view>
        <view v-for="record in records" :key="record.id" class="record-row">
          <view class="record-fish" :class="record.kind"></view>
          <text class="record-name">{{ record.name }}</text>
          <text class="record-value">+{{ record.value }}金币</text>
        </view>
      </view>

      <view class="bottom-space"></view>
    </scroll-view>
  </view>
</template>

<script>
import { getUserData, saveUserData, addInventoryItem } from '@/utils/index.js'

const FISH = [
  { kind: 'grass', name: '草鱼', seconds: 38, value: 12, cost: 20 },
  { kind: 'carp', name: '鲤鱼', seconds: 58, value: 24, cost: 36 },
  { kind: 'goldfish', name: '金鱼', seconds: 86, value: 48, cost: 70 }
]

export default {
  data() {
    return {
      userData: {},
      ponds: [],
      activeTool: 'seed',
      todayFish: 0,
      records: [],
      timer: null,
      tools: [
        { id: 'seed', name: '放鱼苗', symbol: '苗' },
        { id: 'feed', name: '喂饲料', symbol: '喂' },
        { id: 'catch', name: '钓鱼', symbol: '钓' }
      ]
    }
  },

  computed: {
    readyCount() {
      return this.ponds.filter(pond => pond.ready).length
    },
    fishTotal() {
      return (this.userData.inventory || []).filter(item => item.source === 'fishing').reduce((sum, item) => sum + (item.count || 0), 0)
    }
  },

  onLoad() {
    this.loadGame()
    this.timer = setInterval(() => this.refreshPonds(true), 1000)
  },

  onUnload() {
    this.persist()
    if (this.timer) clearInterval(this.timer)
  },

  methods: {
    goBack() {
      uni.navigateBack()
    },
    loadGame() {
      this.userData = getUserData()
      this.todayFish = this.userData.todayFish || 0
      const saved = Array.isArray(this.userData.fishPonds) ? this.userData.fishPonds : []
      this.ponds = Array.from({ length: 12 }, (_, index) => ({
        id: index,
        fish: null,
        plantedAt: 0,
        progress: 0,
        ready: false,
        feeding: false,
        caught: false,
        ...(saved[index] || {})
      }))
      this.refreshPonds()
    },
    persist() {
      this.userData.todayFish = this.todayFish
      this.userData.fishPonds = this.ponds.map(({ feeding, caught, ...pond }) => pond)
      saveUserData(this.userData)
    },
    refreshPonds(shouldSave = false) {
      const now = Date.now()
      this.ponds = this.ponds.map(pond => {
        const next = { ...pond }
        if (!next.fish) return next
        const duration = next.fish.seconds * 1000
        next.progress = Math.min(100, Math.floor(((now - next.plantedAt) / duration) * 100))
        next.ready = next.progress >= 100
        return next
      })
      if (shouldSave) this.persist()
    },
    handlePondTap(index) {
      if (this.activeTool === 'seed') return this.seedPond(index)
      if (this.activeTool === 'feed') return this.feedPond(index)
      if (this.activeTool === 'catch') return this.catchPond(index)
    },
    seedPond(index) {
      const pond = this.ponds[index]
      if (pond.fish) {
        uni.showToast({ title: '这个鱼塘已经有鱼了', icon: 'none' })
        return
      }
      const fish = FISH[(index + Math.floor(Date.now() / 1000)) % FISH.length]
      if ((this.userData.gold || 0) < fish.cost) {
        uni.showToast({ title: '金币不够买鱼苗', icon: 'none' })
        return
      }
      this.userData.gold -= fish.cost
      this.ponds[index] = {
        ...pond,
        fish,
        plantedAt: Date.now(),
        progress: 0,
        ready: false
      }
      this.persist()
    },
    feedPond(index) {
      const pond = this.ponds[index]
      if (!pond.fish) {
        uni.showToast({ title: '先放鱼苗', icon: 'none' })
        return
      }
      if (pond.ready) {
        uni.showToast({ title: '已经成熟，可以钓鱼了', icon: 'none' })
        return
      }
      pond.plantedAt -= pond.fish.seconds * 1000 * 0.18
      pond.feeding = true
      setTimeout(() => { pond.feeding = false }, 700)
      this.refreshPonds(true)
    },
    catchPond(index) {
      const pond = this.ponds[index]
      if (!pond.fish) {
        uni.showToast({ title: '空鱼塘不能钓鱼', icon: 'none' })
        return
      }
      if (!pond.ready) {
        uni.showToast({ title: '鱼还小，先喂饲料', icon: 'none' })
        return
      }
      if (this.todayFish >= 20) {
        uni.showToast({ title: '今日钓鱼次数已用完', icon: 'none' })
        return
      }
      this.todayFish += 1
      pond.caught = true
      setTimeout(() => {
        const fish = pond.fish
        addInventoryItem(this.userData, {
          id: `fish-${fish.kind}`,
          name: fish.name,
          icon: fish.name.slice(0, 1),
          source: 'fishing'
        }, 1)
        this.userData.gold = (this.userData.gold || 0) + fish.value
        this.records.unshift({ id: Date.now(), kind: fish.kind, name: fish.name, value: fish.value })
        if (this.records.length > 6) this.records.pop()
        this.ponds[index] = { id: index, fish: null, plantedAt: 0, progress: 0, ready: false, feeding: false, caught: false }
        this.persist()
      }, 650)
    }
  }
}
</script>

<style lang="scss">
.fish-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #9de2ff 0%, #e8fbff 42%, #c4ead7 100%);
}

.game-header {
  padding: calc(var(--status-bar-height, 44px) + 18rpx) 30rpx 18rpx;
  display: flex;
  align-items: center;
  gap: 18rpx;
}

.back-btn,
.header-chip {
  height: 64rpx;
  min-width: 64rpx;
  border-radius: 20rpx;
  background: rgba(255, 255, 255, 0.72);
  color: #16729b;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
}

.back-btn text { font-size: 46rpx; }

.header-copy {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.header-title {
  font-size: 40rpx;
  font-weight: 800;
  color: #164e63;
}

.header-subtitle {
  margin-top: 4rpx;
  font-size: 24rpx;
  color: rgba(22, 78, 99, 0.7);
}

.fish-hud {
  margin: 0 30rpx 18rpx;
  display: flex;
  gap: 16rpx;
}

.fish-hud view {
  flex: 1;
  padding: 18rpx;
  border-radius: 20rpx;
  background: rgba(255, 255, 255, 0.75);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.hud-value {
  font-size: 34rpx;
  font-weight: 800;
  color: #0f8ab4;
}

.hud-label {
  font-size: 22rpx;
  color: #577985;
}

.fish-scroll {
  height: calc(100vh - var(--status-bar-height, 44px) - 190rpx);
}

.pond-scene {
  position: relative;
  min-height: 780rpx;
  margin: 0 20rpx;
  border-radius: 28rpx;
  overflow: hidden;
  background: radial-gradient(circle at 40% 28%, #8eeaff 0%, #32a8d1 42%, #0f6f95 100%);
}

.water-shine {
  position: absolute;
  height: 22rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.34);
  animation: waterSlide 3.8s ease-in-out infinite;
}

.shine-a {
  width: 220rpx;
  top: 130rpx;
  left: 60rpx;
}

.shine-b {
  width: 180rpx;
  top: 310rpx;
  right: 56rpx;
  animation-delay: 1s;
}

.reed {
  position: absolute;
  width: 120rpx;
  height: 150rpx;
  bottom: 20rpx;
}

.reed::before,
.reed::after {
  content: '';
  position: absolute;
  bottom: 0;
  width: 12rpx;
  height: 140rpx;
  border-radius: 999rpx;
  background: #5e9d45;
  transform-origin: bottom center;
}

.reed::before { left: 20rpx; transform: rotate(-12deg); }
.reed::after { left: 58rpx; transform: rotate(16deg); }
.reed-a { left: 0; }
.reed-b { right: 0; transform: scaleX(-1); }

.dock {
  position: absolute;
  right: 60rpx;
  bottom: 52rpx;
  width: 240rpx;
  height: 56rpx;
  border-radius: 12rpx;
  background: repeating-linear-gradient(90deg, #9a693a 0 38rpx, #7b4f2b 38rpx 44rpx);
  transform: perspective(420rpx) rotateX(52deg) rotateZ(-6deg);
  box-shadow: 0 24rpx 30rpx rgba(48, 70, 45, 0.24);
}

.pond-cell {
  position: absolute;
  width: 150rpx;
  height: 112rpx;
}

.pond-cell:nth-child(6) { left: 52rpx; top: 92rpx; }
.pond-cell:nth-child(7) { left: 260rpx; top: 90rpx; }
.pond-cell:nth-child(8) { right: 54rpx; top: 112rpx; }
.pond-cell:nth-child(9) { left: 92rpx; top: 260rpx; }
.pond-cell:nth-child(10) { right: 150rpx; top: 270rpx; }
.pond-cell:nth-child(11) { left: 38rpx; top: 440rpx; }
.pond-cell:nth-child(12) { left: 250rpx; top: 438rpx; }
.pond-cell:nth-child(13) { right: 48rpx; top: 436rpx; }
.pond-cell:nth-child(14) { left: 94rpx; top: 608rpx; }
.pond-cell:nth-child(15) { left: 300rpx; top: 612rpx; }
.pond-cell:nth-child(16) { right: 18rpx; top: 600rpx; }
.pond-cell:nth-child(17) { left: 18rpx; top: 610rpx; }

.pond-water {
  position: absolute;
  inset: 8rpx 6rpx;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #d9fbff 0%, #53cde9 46%, #0a7fa7 100%);
  transform: perspective(360rpx) rotateX(58deg);
  box-shadow: inset 0 8rpx 0 rgba(255, 255, 255, 0.34), 0 18rpx 24rpx rgba(7, 83, 111, 0.25);
}

.pond-ripple {
  position: absolute;
  left: 45rpx;
  top: 38rpx;
  width: 60rpx;
  height: 34rpx;
  border-radius: 50%;
  border: 3rpx solid rgba(255, 255, 255, 0.46);
  animation: ripple 2s ease-in-out infinite;
}

.empty-pond {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.85);
  font-size: 24rpx;
  font-weight: 800;
}

.fish-css {
  position: absolute;
  left: 48rpx;
  top: 38rpx;
  width: 72rpx;
  height: 34rpx;
  animation: swim 2.4s ease-in-out infinite;
}

.fish-css.ready {
  animation: swimReady 1s ease-in-out infinite;
}

.fish-body,
.fish-tail,
.fish-eye {
  position: absolute;
}

.fish-body {
  left: 18rpx;
  top: 6rpx;
  width: 44rpx;
  height: 24rpx;
  border-radius: 50%;
  background: #79d68a;
}

.fish-tail {
  left: 0;
  top: 8rpx;
  width: 24rpx;
  height: 20rpx;
  clip-path: polygon(0 0, 100% 50%, 0 100%);
  background: #4aa65d;
}

.fish-eye {
  right: 12rpx;
  top: 13rpx;
  width: 5rpx;
  height: 5rpx;
  border-radius: 50%;
  background: #12313a;
}

.fish-css.carp .fish-body { background: #f1a35f; }
.fish-css.carp .fish-tail { background: #c97236; }
.fish-css.goldfish .fish-body { background: #ffd65f; }
.fish-css.goldfish .fish-tail { background: #d49a25; }

.pond-progress {
  position: absolute;
  left: 32rpx;
  right: 32rpx;
  bottom: 18rpx;
  height: 8rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.5);
  overflow: hidden;
}

.pond-progress view {
  height: 100%;
  border-radius: inherit;
  background: #4CAF50;
}

.pond-label {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 28rpx;
  text-align: center;
  color: #ffffff;
  font-size: 20rpx;
  font-weight: 800;
  text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.22);
}

.hook-line {
  position: absolute;
  left: 74rpx;
  top: -80rpx;
  width: 3rpx;
  height: 120rpx;
  background: rgba(61, 51, 39, 0.7);
  animation: hookPull 0.65s ease-out forwards;
}

.hook-line view {
  position: absolute;
  bottom: -8rpx;
  left: -12rpx;
  width: 24rpx;
  height: 24rpx;
  border-right: 4rpx solid #3d3327;
  border-bottom: 4rpx solid #3d3327;
  border-radius: 0 0 18rpx 0;
}

.tool-panel,
.catch-card {
  margin: 24rpx 30rpx 0;
  padding: 22rpx;
  border-radius: 24rpx;
  background: rgba(255, 255, 255, 0.9);
}

.tool-panel {
  display: flex;
  gap: 14rpx;
}

.tool-btn {
  flex: 1;
  min-height: 92rpx;
  border-radius: 18rpx;
  background: #edf8fb;
  color: #16729b;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
}

.tool-btn.active {
  background: #168bb4;
  color: #ffffff;
}

.tool-symbol {
  font-size: 26rpx;
  font-weight: 800;
}

.tool-name {
  font-size: 22rpx;
}

.section-title {
  display: block;
  margin-bottom: 16rpx;
  font-size: 30rpx;
  font-weight: 800;
  color: #333333;
}

.empty-record {
  padding: 28rpx 0;
  color: #888888;
  font-size: 24rpx;
  text-align: center;
}

.record-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 16rpx 0;
  border-top: 2rpx solid #f0f0f0;
}

.record-fish {
  position: relative;
  width: 52rpx;
  height: 28rpx;
  border-radius: 50%;
  background: #79d68a;
}

.record-fish::before {
  content: '';
  position: absolute;
  left: -14rpx;
  top: 5rpx;
  width: 20rpx;
  height: 18rpx;
  clip-path: polygon(0 0, 100% 50%, 0 100%);
  background: inherit;
}

.record-fish.carp { background: #f1a35f; }
.record-fish.goldfish { background: #ffd65f; }

.record-name {
  flex: 1;
  font-size: 26rpx;
  color: #333333;
}

.record-value {
  font-size: 26rpx;
  font-weight: 800;
  color: #168bb4;
}

.bottom-space { height: 60rpx; }

@keyframes waterSlide {
  0%, 100% { transform: translateX(0); opacity: 0.2; }
  50% { transform: translateX(42rpx); opacity: 0.48; }
}

@keyframes ripple {
  0% { transform: perspective(300rpx) rotateX(58deg) scale(0.5); opacity: 0.8; }
  100% { transform: perspective(300rpx) rotateX(58deg) scale(1.8); opacity: 0; }
}

@keyframes swim {
  0%, 100% { transform: translateX(-8rpx) rotate(-4deg); }
  50% { transform: translateX(12rpx) rotate(5deg); }
}

@keyframes swimReady {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-10rpx) scale(1.08); }
}

@keyframes hookPull {
  0% { transform: translateY(0); opacity: 1; }
  100% { transform: translateY(-70rpx); opacity: 0; }
}
</style>
