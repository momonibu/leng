<template>
  <view class="ranch-page">
    <view class="game-header">
      <view class="back-btn" @tap="goBack"><text>‹</text></view>
      <view class="header-copy">
        <text class="header-title">我的养殖场</text>
        <text class="header-subtitle">喂食、清洁、收获产物</text>
      </view>
      <view class="header-chip"><text>Lv.{{ userData.level || 1 }}</text></view>
    </view>

    <view class="ranch-hud">
      <view class="hud-item"><text class="hud-value">{{ unlockedPens }}/12</text><text class="hud-label">栏位</text></view>
      <view class="hud-item"><text class="hud-value">{{ readyCount }}</text><text class="hud-label">可收获</text></view>
      <view class="hud-item"><text class="hud-value">{{ userData.gold || 0 }}</text><text class="hud-label">金币</text></view>
    </view>

    <scroll-view class="game-scroll" scroll-y :show-scrollbar="false">
      <view class="ranch-scene">
        <view class="ranch-bg">
          <view class="ranch-sun"></view>
          <view class="ranch-cloud cloud-a"></view>
          <view class="ranch-cloud cloud-b"></view>
          <view class="barn">
            <view class="barn-roof"></view>
            <view class="barn-body"></view>
            <view class="barn-door"></view>
          </view>
        </view>

        <view class="pen-board">
          <view
            v-for="pen in pens"
            :key="pen.id"
            class="pen-cell"
            :class="{ locked: pen.locked, dirty: pen.dirty, hungry: pen.hungry, ready: pen.ready }"
            @tap="handlePenTap(pen.id)"
          >
            <view class="pen-floor"></view>
            <view class="pen-fence front"></view>
            <view class="pen-fence back"></view>
            <view v-if="pen.locked" class="lock-layer">
              <text>Lv{{ pen.unlockLevel }}</text>
              <text>解锁</text>
            </view>
            <view v-else-if="!pen.animal" class="empty-pen">
              <text>空栏</text>
              <text>点此养殖</text>
            </view>
            <view v-else class="animal-wrap">
              <view class="animal-shadow"></view>
              <view class="animal-css" :class="[pen.animal.kind, { bounce: pen.effect }]">
                <view class="animal-body"></view>
                <view class="animal-head"></view>
                <view class="animal-ear left"></view>
                <view class="animal-ear right"></view>
                <view class="animal-eye left"></view>
                <view class="animal-eye right"></view>
                <view class="animal-tail"></view>
              </view>
              <text class="animal-name">{{ pen.animal.name }}</text>
              <view class="grow-track"><view class="grow-fill" :style="{ width: pen.progress + '%' }"></view></view>
              <text class="state-pill">{{ getPenState(pen) }}</text>
            </view>
          </view>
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

      <view class="log-card">
        <text class="section-title">收获记录</text>
        <view v-if="logs.length === 0" class="empty-log">照顾动物后，这里会记录产物和金币收益</view>
        <view v-for="log in logs" :key="log.id" class="log-row">
          <text>{{ log.text }}</text>
          <text class="log-time">{{ log.time }}</text>
        </view>
      </view>

      <view class="bottom-space"></view>
    </scroll-view>

    <view v-if="showAnimalSheet" class="sheet-mask" @tap="showAnimalSheet = false">
      <view class="animal-sheet" @tap.stop>
        <view class="sheet-head">
          <text class="sheet-title">选择动物</text>
          <text class="sheet-close" @tap="showAnimalSheet = false">×</text>
        </view>
        <view
          v-for="animal in animals"
          :key="animal.kind"
          class="animal-option"
          @tap="placeAnimal(animal)"
        >
          <view class="mini-animal" :class="animal.kind"><view></view></view>
          <view class="option-copy">
            <text class="option-title">{{ animal.name }}</text>
            <text class="option-desc">成长{{ animal.seconds }}秒 · 产物{{ animal.productName }} · 成本{{ animal.cost }}金币</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { getUserData, saveUserData, addInventoryItem } from '@/utils/index.js'

const TOTAL_PENS = 12
const ANIMALS = [
  { kind: 'chicken', name: '小鸡', productName: '鸡蛋', productIcon: '蛋', seconds: 45, cost: 40, reward: 18, exp: 8 },
  { kind: 'cow', name: '奶牛', productName: '牛奶', productIcon: '奶', seconds: 80, cost: 90, reward: 36, exp: 15 },
  { kind: 'rabbit', name: '兔子', productName: '兔绒', productIcon: '绒', seconds: 60, cost: 65, reward: 26, exp: 12 }
]

export default {
  data() {
    return {
      userData: {},
      pens: [],
      activeTool: 'breed',
      selectedPen: -1,
      showAnimalSheet: false,
      timer: null,
      logs: [],
      animals: ANIMALS,
      tools: [
        { id: 'breed', name: '养殖', symbol: '养' },
        { id: 'feed', name: '喂食', symbol: '食' },
        { id: 'clean', name: '清洁', symbol: '扫' },
        { id: 'harvest', name: '收获', symbol: '收' }
      ]
    }
  },

  computed: {
    unlockedPens() {
      return this.pens.filter(pen => !pen.locked).length
    },
    readyCount() {
      return this.pens.filter(pen => pen.ready && !pen.locked).length
    }
  },

  onLoad() {
    this.loadGame()
    this.startTimer()
  },

  onUnload() {
    this.persistGame()
    if (this.timer) clearInterval(this.timer)
  },

  methods: {
    goBack() {
      uni.navigateBack()
    },
    createPen(index, extra = {}) {
      const level = Math.floor(index / 3) * 2 + 1
      return {
        id: index,
        locked: (this.userData.level || 1) < level,
        unlockLevel: level,
        animal: null,
        plantedAt: 0,
        progress: 0,
        ready: false,
        hungry: false,
        dirty: false,
        effect: false,
        ...extra
      }
    },
    loadGame() {
      this.userData = getUserData()
      const saved = Array.isArray(this.userData.ranchPens) ? this.userData.ranchPens : []
      this.pens = Array.from({ length: TOTAL_PENS }, (_, index) => this.createPen(index, saved[index] || {}))
      this.refreshPens()
    },
    persistGame() {
      this.userData.ranchPens = this.pens.map(({ effect, ...pen }) => pen)
      saveUserData(this.userData)
    },
    startTimer() {
      this.timer = setInterval(() => this.refreshPens(true), 1000)
    },
    refreshPens(shouldSave = false) {
      const now = Date.now()
      this.pens = this.pens.map(pen => {
        const next = { ...pen }
        next.locked = (this.userData.level || 1) < next.unlockLevel
        if (!next.animal || next.locked) return next

        const duration = next.animal.seconds * 1000
        const elapsed = Math.max(0, now - next.plantedAt)
        next.progress = Math.min(100, Math.floor((elapsed / duration) * 100))
        next.ready = next.progress >= 100
        if (!next.ready && elapsed > duration * 0.35 && !next.hungry && Math.random() < 0.03) next.hungry = true
        if (!next.ready && elapsed > duration * 0.5 && !next.dirty && Math.random() < 0.025) next.dirty = true
        return next
      })
      if (shouldSave) this.persistGame()
    },
    handlePenTap(index) {
      const pen = this.pens[index]
      if (!pen || pen.locked) {
        uni.showToast({ title: '等级不足，先去主农场升级', icon: 'none' })
        return
      }

      if (this.activeTool === 'breed') {
        if (pen.animal) {
          uni.showToast({ title: '这个栏位已经有动物了', icon: 'none' })
          return
        }
        this.selectedPen = index
        this.showAnimalSheet = true
        return
      }

      if (!pen.animal) {
        uni.showToast({ title: '空栏位需要先养殖', icon: 'none' })
        return
      }

      if (this.activeTool === 'feed') this.feedPen(index)
      if (this.activeTool === 'clean') this.cleanPen(index)
      if (this.activeTool === 'harvest') this.harvestPen(index)
    },
    placeAnimal(animal) {
      if ((this.userData.gold || 0) < animal.cost) {
        uni.showToast({ title: '金币不够，先去农场收成', icon: 'none' })
        return
      }
      this.userData.gold -= animal.cost
      this.pens[this.selectedPen] = this.createPen(this.selectedPen, {
        locked: false,
        animal,
        plantedAt: Date.now()
      })
      this.showAnimalSheet = false
      this.flashPen(this.selectedPen)
      this.persistGame()
    },
    feedPen(index) {
      const pen = this.pens[index]
      pen.hungry = false
      pen.plantedAt -= pen.animal.seconds * 1000 * 0.12
      this.flashPen(index)
      this.refreshPens(true)
    },
    cleanPen(index) {
      const pen = this.pens[index]
      pen.dirty = false
      pen.plantedAt -= pen.animal.seconds * 1000 * 0.08
      this.flashPen(index)
      this.refreshPens(true)
    },
    harvestPen(index) {
      const pen = this.pens[index]
      if (!pen.ready) {
        uni.showToast({ title: '还没成熟，继续照顾一下', icon: 'none' })
        return
      }
      addInventoryItem(this.userData, {
        id: `animal-${pen.animal.kind}`,
        name: pen.animal.productName,
        icon: pen.animal.productIcon,
        source: 'ranch'
      }, 1)
      this.userData.gold = (this.userData.gold || 0) + pen.animal.reward
      this.userData.exp = (this.userData.exp || 0) + pen.animal.exp
      this.logs.unshift({
        id: Date.now(),
        text: `收获${pen.animal.productName}，金币 +${pen.animal.reward}`,
        time: '刚刚'
      })
      this.pens[index] = this.createPen(index, { locked: false })
      this.persistGame()
    },
    flashPen(index) {
      this.pens[index].effect = true
      setTimeout(() => {
        if (this.pens[index]) this.pens[index].effect = false
      }, 700)
    },
    getPenState(pen) {
      if (pen.ready) return '可收获'
      if (pen.hungry) return '待喂食'
      if (pen.dirty) return '待清洁'
      return `${pen.progress}%`
    }
  }
}
</script>

<style lang="scss">
.ranch-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #dff5ff 0%, #f8fbef 42%, #d8efbf 100%);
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
  background: rgba(255, 255, 255, 0.82);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #3f6839;
  font-weight: 800;
  box-shadow: 0 8rpx 18rpx rgba(63, 104, 57, 0.08);
}

.back-btn text {
  font-size: 46rpx;
  line-height: 1;
}

.header-copy {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.header-title {
  font-size: 40rpx;
  font-weight: 800;
  color: #333333;
}

.header-subtitle,
.hud-label,
.section-title,
.option-desc,
.log-time {
  color: #777777;
}

.header-subtitle {
  margin-top: 4rpx;
  font-size: 24rpx;
}

.ranch-hud {
  margin: 0 30rpx 18rpx;
  display: flex;
  gap: 16rpx;
}

.hud-item {
  flex: 1;
  padding: 18rpx;
  border-radius: 22rpx;
  background: rgba(255, 255, 255, 0.88);
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 8rpx 20rpx rgba(63, 104, 57, 0.06);
}

.hud-value {
  font-size: 34rpx;
  font-weight: 800;
  color: #4CAF50;
}

.hud-label {
  font-size: 22rpx;
}

.game-scroll {
  height: calc(100vh - var(--status-bar-height, 44px) - 190rpx);
}

.ranch-scene {
  margin: 0 20rpx;
  position: relative;
  min-height: 830rpx;
  overflow: hidden;
  border-radius: 28rpx;
}

.ranch-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, #bfefff 0%, #e6f8db 45%, #84c55f 100%);
}

.ranch-sun {
  position: absolute;
  right: 48rpx;
  top: 42rpx;
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  background: radial-gradient(circle, #fff5a8 0%, #ffd96a 52%, rgba(255, 217, 106, 0) 72%);
}

.ranch-cloud {
  position: absolute;
  height: 32rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.88);
  animation: cloudDrift 8s ease-in-out infinite;
}

.ranch-cloud::before,
.ranch-cloud::after {
  content: '';
  position: absolute;
  border-radius: 50%;
  background: inherit;
}

.ranch-cloud::before {
  width: 54rpx;
  height: 54rpx;
  left: 18rpx;
  top: -16rpx;
}

.ranch-cloud::after {
  width: 70rpx;
  height: 70rpx;
  right: 20rpx;
  top: -28rpx;
}

.cloud-a {
  top: 92rpx;
  left: 46rpx;
  width: 160rpx;
}

.cloud-b {
  top: 162rpx;
  right: 120rpx;
  width: 130rpx;
  animation-delay: 1s;
}

.barn {
  position: absolute;
  right: 48rpx;
  top: 210rpx;
  width: 178rpx;
  height: 150rpx;
}

.barn-roof {
  position: absolute;
  top: 0;
  left: 4rpx;
  width: 170rpx;
  height: 76rpx;
  border-radius: 18rpx 18rpx 8rpx 8rpx;
  background: linear-gradient(180deg, #c85a3d 0%, #8f2f1d 100%);
  transform: skewX(-10deg);
}

.barn-body {
  position: absolute;
  left: 22rpx;
  bottom: 0;
  width: 132rpx;
  height: 100rpx;
  border-radius: 14rpx;
  background: #c54d35;
  box-shadow: inset 0 -14rpx 0 rgba(104, 32, 22, 0.24);
}

.barn-door {
  position: absolute;
  left: 68rpx;
  bottom: 0;
  width: 42rpx;
  height: 62rpx;
  border-radius: 10rpx 10rpx 0 0;
  background: #6b3e22;
}

.pen-board {
  position: relative;
  z-index: 2;
  padding-top: 310rpx;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18rpx 14rpx;
  transform: perspective(900rpx) rotateX(48deg);
  transform-origin: center top;
}

.pen-cell {
  position: relative;
  height: 150rpx;
  transform-style: preserve-3d;
}

.pen-floor {
  position: absolute;
  inset: 12rpx 8rpx;
  border-radius: 18rpx;
  background: linear-gradient(145deg, #d6b273 0%, #b88245 100%);
  box-shadow: inset 0 8rpx 0 rgba(255, 236, 176, 0.28), 0 18rpx 22rpx rgba(83, 76, 38, 0.22);
}

.pen-fence {
  position: absolute;
  left: 14rpx;
  right: 14rpx;
  height: 14rpx;
  border-radius: 999rpx;
  background: #8b5f32;
}

.pen-fence.back {
  top: 22rpx;
}

.pen-fence.front {
  bottom: 22rpx;
  transform: translateZ(18rpx);
}

.lock-layer,
.empty-pen,
.animal-wrap {
  position: absolute;
  inset: 14rpx 10rpx;
  transform: rotateX(-48deg) translateY(-20rpx);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
}

.lock-layer {
  border-radius: 18rpx;
  background: rgba(80, 92, 76, 0.64);
  color: #ffffff;
  font-size: 22rpx;
  font-weight: 700;
}

.empty-pen {
  color: rgba(255, 255, 255, 0.9);
  font-size: 22rpx;
  gap: 4rpx;
}

.animal-shadow {
  position: absolute;
  bottom: 22rpx;
  width: 80rpx;
  height: 24rpx;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.18);
  filter: blur(4rpx);
}

.animal-css {
  position: relative;
  width: 88rpx;
  height: 70rpx;
  animation: idleHop 2.2s ease-in-out infinite;
}

.animal-css.bounce {
  animation: happyHop 0.45s ease-in-out 2;
}

.animal-body,
.animal-head,
.animal-ear,
.animal-eye,
.animal-tail {
  position: absolute;
}

.animal-body {
  left: 18rpx;
  bottom: 8rpx;
  width: 58rpx;
  height: 42rpx;
  border-radius: 50%;
  background: #fff4cf;
  box-shadow: inset 0 -8rpx 0 rgba(0, 0, 0, 0.08);
}

.animal-head {
  left: 4rpx;
  top: 14rpx;
  width: 38rpx;
  height: 34rpx;
  border-radius: 50%;
  background: #fff4cf;
}

.animal-ear {
  top: 6rpx;
  width: 12rpx;
  height: 20rpx;
  border-radius: 50%;
  background: #f2d38b;
}

.animal-ear.left { left: 8rpx; transform: rotate(-24deg); }
.animal-ear.right { left: 28rpx; transform: rotate(24deg); }

.animal-eye {
  top: 26rpx;
  width: 5rpx;
  height: 5rpx;
  border-radius: 50%;
  background: #333333;
}

.animal-eye.left { left: 14rpx; }
.animal-eye.right { left: 28rpx; }

.animal-tail {
  right: 4rpx;
  top: 28rpx;
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  background: #fff4cf;
}

.animal-css.cow .animal-body,
.animal-css.cow .animal-head,
.animal-css.cow .animal-tail {
  background: #f8f8f2;
}

.animal-css.cow .animal-body::after {
  content: '';
  position: absolute;
  left: 16rpx;
  top: 10rpx;
  width: 16rpx;
  height: 14rpx;
  border-radius: 50%;
  background: #6b4b35;
  box-shadow: 24rpx 8rpx 0 #6b4b35;
}

.animal-css.rabbit .animal-ear {
  height: 34rpx;
  top: -12rpx;
  background: #ffffff;
}

.animal-name {
  margin-top: 2rpx;
  color: #4b3518;
  font-size: 20rpx;
  font-weight: 700;
}

.grow-track {
  margin-top: 4rpx;
  width: 88rpx;
  height: 8rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.72);
  overflow: hidden;
}

.grow-fill {
  height: 100%;
  border-radius: inherit;
  background: #4CAF50;
}

.state-pill {
  margin-top: 4rpx;
  padding: 2rpx 10rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.8);
  color: #3f6839;
  font-size: 18rpx;
}

.tool-panel,
.log-card {
  margin: 24rpx 30rpx 0;
  padding: 22rpx;
  border-radius: 24rpx;
  background: rgba(255, 255, 255, 0.92);
  box-shadow: 0 8rpx 24rpx rgba(63, 104, 57, 0.08);
}

.tool-panel {
  display: flex;
  gap: 14rpx;
}

.tool-btn {
  flex: 1;
  min-height: 92rpx;
  border-radius: 18rpx;
  background: #f4f7ef;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
}

.tool-btn.active {
  background: #4CAF50;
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
  margin-bottom: 14rpx;
  font-size: 28rpx;
  font-weight: 800;
  color: #333333;
}

.empty-log,
.log-row {
  padding: 16rpx 0;
  font-size: 24rpx;
  color: #666666;
}

.log-row {
  display: flex;
  justify-content: space-between;
  border-top: 2rpx solid #f1f3ed;
}

.sheet-mask {
  position: fixed;
  inset: 0;
  z-index: 50;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: flex-end;
}

.animal-sheet {
  width: 100%;
  padding: 30rpx;
  border-radius: 30rpx 30rpx 0 0;
  background: #ffffff;
}

.sheet-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18rpx;
}

.sheet-title {
  font-size: 34rpx;
  font-weight: 800;
  color: #333333;
}

.sheet-close {
  font-size: 46rpx;
  color: #999999;
}

.animal-option {
  padding: 18rpx;
  border-radius: 20rpx;
  background: #f8faf3;
  display: flex;
  align-items: center;
  gap: 18rpx;
  margin-bottom: 14rpx;
}

.mini-animal {
  width: 70rpx;
  height: 54rpx;
  border-radius: 50%;
  background: #fff4cf;
  box-shadow: inset 0 -8rpx 0 rgba(0, 0, 0, 0.08);
}

.mini-animal.cow {
  background: linear-gradient(90deg, #f8f8f2 0%, #f8f8f2 45%, #6b4b35 46%, #6b4b35 65%, #f8f8f2 66%);
}

.mini-animal.rabbit {
  background: #ffffff;
}

.option-copy {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.option-title {
  font-size: 28rpx;
  font-weight: 800;
  color: #333333;
}

.option-desc {
  margin-top: 6rpx;
  font-size: 22rpx;
}

.bottom-space {
  height: 60rpx;
}

@keyframes cloudDrift {
  0%, 100% { transform: translateX(0); }
  50% { transform: translateX(26rpx); }
}

@keyframes idleHop {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6rpx); }
}

@keyframes happyHop {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-16rpx) scale(1.06); }
}
</style>
