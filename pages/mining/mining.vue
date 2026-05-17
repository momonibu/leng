<template>
  <view class="mine-page">
    <view class="game-header">
      <view class="back-btn" @tap="goBack"><text>‹</text></view>
      <view class="header-copy">
        <text class="header-title">助农公益矿</text>
        <text class="header-subtitle">点击矿坑连续开采，金矿 Lv10 解锁</text>
      </view>
      <view class="header-chip"><text>{{ todayMines }}/30</text></view>
    </view>

    <view class="mine-hud">
      <view><text class="hud-value">{{ userData.silver || 0 }}</text><text class="hud-label">银币</text></view>
      <view><text class="hud-value gold">{{ userData.goldMine || 0 }}</text><text class="hud-label">金矿</text></view>
      <view><text class="hud-value">{{ userData.gold || 0 }}</text><text class="hud-label">金币</text></view>
    </view>

    <scroll-view class="mine-scroll" scroll-y :show-scrollbar="false">
      <view class="mountain-scene">
        <view class="mountain-back"></view>
        <view class="rail rail-a"></view>
        <view class="rail rail-b"></view>
        <view
          v-for="pit in pits"
          :key="pit.id"
          class="pit"
          :class="{ active: pit.active, cracked: pit.cracked, locked: pit.locked }"
          @tap="digPit(pit.id)"
        >
          <view class="pit-hole"></view>
          <view class="ore-gem" :class="pit.oreClass"></view>
          <view class="pickaxe-css" v-if="pit.active"><view></view></view>
          <view class="spark spark-a"></view>
          <view class="spark spark-b"></view>
          <text v-if="pit.locked" class="pit-lock">Lv10</text>
        </view>
      </view>

      <view class="mine-action">
        <view class="boost-btn" @tap="boostMine"><text>加速挖矿</text></view>
        <text class="mine-tip">{{ tip }}</text>
      </view>

      <view class="record-card">
        <text class="section-title">本次开采</text>
        <view v-if="records.length === 0" class="empty-record">点击矿坑，矿石会从坑里弹出来</view>
        <view v-for="record in records" :key="record.id" class="record-row">
          <view class="record-mark" :class="record.type"></view>
          <text class="record-name">{{ record.name }}</text>
          <text class="record-value">+{{ record.amount }}</text>
        </view>
      </view>

      <view class="bottom-space"></view>
    </scroll-view>
  </view>
</template>

<script>
import { getUserData, saveUserData, getRandomInt } from '@/utils/index.js'

const TOTAL_PITS = 12

export default {
  data() {
    return {
      userData: {},
      pits: [],
      records: [],
      todayMines: 0,
      tip: '选择一个矿坑开始开采'
    }
  },

  onLoad() {
    this.userData = getUserData()
    this.todayMines = this.userData.todayMines || 0
    this.pits = Array.from({ length: TOTAL_PITS }, (_, index) => ({
      id: index,
      active: false,
      cracked: false,
      locked: index > 7 && (this.userData.level || 1) < 10,
      oreClass: index > 7 ? 'gold' : 'silver'
    }))
  },

  onUnload() {
    this.persist()
  },

  methods: {
    goBack() {
      uni.navigateBack()
    },
    persist() {
      this.userData.todayMines = this.todayMines
      saveUserData(this.userData)
    },
    digPit(index, boosted = false) {
      const pit = this.pits[index]
      if (!pit || pit.active) return
      if (pit.locked) {
        uni.showToast({ title: '金矿 Lv10 解锁', icon: 'none' })
        return
      }
      if (this.todayMines >= 30) {
        uni.showToast({ title: '今日挖矿次数已用完', icon: 'none' })
        return
      }

      this.todayMines += 1
      pit.active = true
      pit.cracked = true
      this.tip = '开采中，留意矿石弹出'

      setTimeout(() => {
        const isGold = pit.oreClass === 'gold' && Math.random() < 0.45
        const amount = isGold ? getRandomInt(1, 2) : getRandomInt(boosted ? 3 : 1, boosted ? 7 : 4)
        if (isGold) {
          this.userData.goldMine = (this.userData.goldMine || 0) + amount
        } else {
          this.userData.silver = (this.userData.silver || 0) + amount
        }
        this.userData.gold = (this.userData.gold || 0) + (isGold ? 20 : amount * 2)
        this.records.unshift({
          id: Date.now() + index,
          type: isGold ? 'gold' : 'silver',
          name: isGold ? '金矿' : '银币',
          amount
        })
        if (this.records.length > 6) this.records.pop()
        this.persist()
        pit.active = false
        setTimeout(() => { pit.cracked = false }, 600)
        this.tip = '继续点击矿坑开采'
      }, boosted ? 520 : 900)
    },
    boostMine() {
      const available = this.pits.filter(pit => !pit.locked && !pit.active)
      if (!available.length) return
      available.slice(0, 3).forEach((pit, offset) => {
        setTimeout(() => this.digPit(pit.id, true), offset * 150)
      })
    }
  }
}
</script>

<style lang="scss">
.mine-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #50555c 0%, #8a8174 45%, #d6c2a0 100%);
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
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
}

.back-btn text {
  font-size: 46rpx;
}

.header-copy {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.header-title {
  font-size: 40rpx;
  font-weight: 800;
  color: #ffffff;
}

.header-subtitle {
  margin-top: 4rpx;
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.72);
}

.mine-hud {
  margin: 0 30rpx 18rpx;
  display: flex;
  gap: 16rpx;
}

.mine-hud view {
  flex: 1;
  padding: 18rpx;
  border-radius: 20rpx;
  background: rgba(255, 255, 255, 0.18);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.hud-value {
  font-size: 34rpx;
  font-weight: 800;
  color: #dce9ff;
}

.hud-value.gold {
  color: #ffe08a;
}

.hud-label {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.72);
}

.mine-scroll {
  height: calc(100vh - var(--status-bar-height, 44px) - 190rpx);
}

.mountain-scene {
  position: relative;
  min-height: 760rpx;
  margin: 0 20rpx;
  border-radius: 28rpx;
  overflow: hidden;
  background: radial-gradient(circle at 50% 8%, #6c737a 0%, #43464b 38%, #2c2928 100%);
}

.mountain-back {
  position: absolute;
  left: -60rpx;
  right: -60rpx;
  bottom: 0;
  height: 620rpx;
  background: linear-gradient(135deg, transparent 0 18%, #575044 18% 48%, transparent 48%),
    linear-gradient(45deg, transparent 0 22%, #746858 22% 58%, transparent 58%);
  opacity: 0.85;
}

.rail {
  position: absolute;
  left: 80rpx;
  right: 80rpx;
  height: 10rpx;
  border-radius: 999rpx;
  background: #6b472c;
  transform: rotate(-9deg);
}

.rail-a { bottom: 116rpx; }
.rail-b { bottom: 154rpx; }

.pit {
  position: absolute;
  width: 150rpx;
  height: 120rpx;
}

.pit:nth-child(4) { left: 50rpx; top: 110rpx; }
.pit:nth-child(5) { left: 260rpx; top: 100rpx; }
.pit:nth-child(6) { right: 50rpx; top: 130rpx; }
.pit:nth-child(7) { left: 120rpx; top: 290rpx; }
.pit:nth-child(8) { right: 150rpx; top: 290rpx; }
.pit:nth-child(9) { left: 42rpx; top: 470rpx; }
.pit:nth-child(10) { left: 250rpx; top: 480rpx; }
.pit:nth-child(11) { right: 40rpx; top: 460rpx; }
.pit:nth-child(12) { left: 120rpx; top: 610rpx; }
.pit:nth-child(13) { right: 170rpx; top: 620rpx; }
.pit:nth-child(14) { right: 20rpx; top: 610rpx; }
.pit:nth-child(15) { left: 18rpx; top: 620rpx; }

.pit-hole {
  position: absolute;
  inset: 18rpx 8rpx;
  border-radius: 50%;
  background: radial-gradient(circle at 48% 60%, #171513 0%, #2a211a 45%, #837462 72%, #a38e74 100%);
  transform: perspective(360rpx) rotateX(58deg);
  box-shadow: 0 22rpx 20rpx rgba(0, 0, 0, 0.34), inset 0 -8rpx 0 rgba(255, 255, 255, 0.08);
}

.pit.cracked .pit-hole {
  animation: pitShake 0.25s ease-in-out 3;
}

.ore-gem {
  position: absolute;
  left: 54rpx;
  top: 42rpx;
  width: 44rpx;
  height: 38rpx;
  border-radius: 10rpx;
  opacity: 0;
  transform: translateY(20rpx) rotate(45deg);
}

.pit.active .ore-gem {
  animation: orePop 0.9s ease forwards;
}

.ore-gem.silver {
  background: linear-gradient(135deg, #f4f7ff 0%, #aab3c4 100%);
}

.ore-gem.gold {
  background: linear-gradient(135deg, #fff3a8 0%, #d99a23 100%);
}

.pickaxe-css {
  position: absolute;
  left: 80rpx;
  top: 8rpx;
  width: 18rpx;
  height: 96rpx;
  border-radius: 999rpx;
  background: #7b4d2b;
  transform-origin: bottom center;
  animation: pickSwing 0.28s ease-in-out infinite;
}

.pickaxe-css view {
  position: absolute;
  left: -30rpx;
  top: 4rpx;
  width: 78rpx;
  height: 18rpx;
  border-radius: 999rpx 999rpx 8rpx 8rpx;
  background: #d2d7de;
}

.spark {
  position: absolute;
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background: #ffd45a;
  opacity: 0;
}

.pit.active .spark {
  animation: sparkFly 0.42s ease-in-out infinite;
}

.spark-a { left: 48rpx; top: 48rpx; }
.spark-b { right: 44rpx; top: 54rpx; animation-delay: 0.14s; }

.pit-lock {
  position: absolute;
  inset: 28rpx 18rpx;
  border-radius: 22rpx;
  background: rgba(0, 0, 0, 0.46);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26rpx;
  font-weight: 800;
}

.mine-action,
.record-card {
  margin: 24rpx 30rpx 0;
  padding: 24rpx;
  border-radius: 24rpx;
  background: rgba(255, 255, 255, 0.9);
}

.boost-btn {
  height: 86rpx;
  border-radius: 999rpx;
  background: #4CAF50;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  font-weight: 800;
}

.mine-tip {
  display: block;
  margin-top: 14rpx;
  text-align: center;
  font-size: 24rpx;
  color: #666666;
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

.record-mark {
  width: 34rpx;
  height: 30rpx;
  border-radius: 8rpx;
  transform: rotate(45deg);
}

.record-mark.silver { background: #bfc8d8; }
.record-mark.gold { background: #dfad38; }

.record-name {
  flex: 1;
  font-size: 26rpx;
  color: #333333;
}

.record-value {
  font-size: 26rpx;
  font-weight: 800;
  color: #4CAF50;
}

.bottom-space { height: 60rpx; }

@keyframes pickSwing {
  0%, 100% { transform: rotate(-38deg); }
  50% { transform: rotate(26deg); }
}

@keyframes pitShake {
  0%, 100% { transform: perspective(360rpx) rotateX(58deg) translateX(0); }
  50% { transform: perspective(360rpx) rotateX(58deg) translateX(6rpx); }
}

@keyframes orePop {
  0% { opacity: 0; transform: translateY(26rpx) rotate(45deg) scale(0.5); }
  35% { opacity: 1; transform: translateY(-24rpx) rotate(45deg) scale(1.1); }
  100% { opacity: 1; transform: translateY(-8rpx) rotate(45deg) scale(1); }
}

@keyframes sparkFly {
  0% { opacity: 0; transform: translate(0, 0) scale(0.5); }
  35% { opacity: 1; }
  100% { opacity: 0; transform: translate(24rpx, -28rpx) scale(1.2); }
}
</style>
