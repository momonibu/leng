<template>
  <view class="farm-page">
    <view class="farm-topbar">
      <view class="farm-tab-bar">
        <view
          class="farm-tab"
          :class="{ active: activeTab === 'mine' }"
          @tap="switchTab('mine')"
        >
          <text>我的农场</text>
        </view>
        <view
          class="farm-tab"
          :class="{ active: activeTab === 'friend' }"
          @tap="switchTab('friend')"
        >
          <text>好友农场</text>
        </view>
      </view>

      <view class="farm-status-card">
        <view class="status-main">
          <view class="status-title-wrap">
            <text class="status-title">晴空农庄</text>
            <text class="status-subtitle">经典农场视角 · 2.5D 地块布局</text>
          </view>
          <view class="status-bag-btn" @tap="openStorage">
            <text class="bag-btn-label">仓库</text>
            <text class="bag-btn-count">{{ inventoryCount }}</text>
          </view>
        </view>

        <view class="status-meta">
          <view class="meta-pill">
            <text class="meta-label">已开垦</text>
            <text class="meta-value">{{ unlockedCount }}/24</text>
          </view>
          <view class="meta-pill">
            <text class="meta-label">等级</text>
            <text class="meta-value">Lv.{{ playerLevel }}</text>
          </view>
          <view class="meta-pill">
            <text class="meta-label">成熟</text>
            <text class="meta-value">{{ maturedCount }} 块</text>
          </view>
        </view>

        <view class="resource-strip">
          <view class="resource-card gold">
            <text class="resource-name">金币</text>
            <text class="resource-value">{{ goldCount }}</text>
          </view>
          <view class="resource-card diamond">
            <text class="resource-name">钻石</text>
            <text class="resource-value">{{ diamondCount }}</text>
          </view>
          <view class="resource-card vitality">
            <text class="resource-name">护理</text>
            <text class="resource-value">{{ activeToolMeta.name }}</text>
          </view>
        </view>

        <view class="exp-panel">
          <view class="exp-text-row">
            <text class="exp-title">成长值</text>
            <text class="exp-value">{{ playerExp }}/{{ expMax }}</text>
          </view>
          <view class="exp-bar">
            <view class="exp-fill" :style="{ width: expPercent + '%' }"></view>
          </view>
          <text class="exp-hint">{{ activeToolMeta.tip }}</text>
        </view>
      </view>
    </view>

    <scroll-view class="farm-main" scroll-y :show-scrollbar="false">
      <view class="farm-scene">
        <view class="scene-sky">
          <view class="sun-halo"></view>
          <view class="cloud cloud-a"></view>
          <view class="cloud cloud-b"></view>
          <view class="cloud cloud-c"></view>
          <view class="bird bird-a"></view>
          <view class="bird bird-b"></view>
        </view>

        <view class="scene-hills">
          <view class="hill hill-back"></view>
          <view class="hill hill-middle"></view>
          <view class="hill hill-front"></view>
        </view>

        <view class="scene-yard">
          <view class="farmhouse">
            <view class="farmhouse-roof"></view>
            <view class="farmhouse-body"></view>
            <view class="farmhouse-door"></view>
            <view class="farmhouse-window left"></view>
            <view class="farmhouse-window right"></view>
            <view class="farmhouse-chimney"></view>
            <view class="smoke smoke-a"></view>
            <view class="smoke smoke-b"></view>
          </view>

          <view class="pond-wrap">
            <view class="pond-water"></view>
            <view class="pond-shine"></view>
          </view>

          <view class="tree-group">
            <view class="tree tree-a"></view>
            <view class="tree tree-b"></view>
            <view class="tree tree-c"></view>
          </view>
        </view>

        <view class="field-board">
          <view class="field-board-head">
            <view>
              <text class="field-title">主农田</text>
              <text class="field-subtitle">点地块就能播种、护理和收成</text>
            </view>
            <view class="field-stats">
              <view class="field-stat-item">
                <text class="field-stat-num">{{ growingCount }}</text>
                <text class="field-stat-label">生长中</text>
              </view>
              <view class="field-stat-item">
                <text class="field-stat-num">{{ statusCount }}</text>
                <text class="field-stat-label">需护理</text>
              </view>
            </view>
          </view>

          <view class="plot-rows">
            <view
              v-for="(row, rowIndex) in plotRows"
              :key="'row-' + rowIndex"
              class="plot-row"
              :class="'row-' + rowIndex"
            >
              <view
                v-for="plot in row"
                :key="plot.id"
                class="plot-cell"
                :class="plotClasses(plot)"
                @tap="handlePlotTap(plot.id)"
              >
                <view class="plot-shadow"></view>
                <view class="plot-base"></view>
                <view class="plot-ridge ridge-a"></view>
                <view class="plot-ridge ridge-b"></view>

                <view v-if="plot.locked" class="plot-lock-mask">
                  <text class="lock-title">未解锁</text>
                  <text class="lock-desc">升级后自动开放</text>
                </view>

                <view v-else class="plot-content">
                  <text class="plot-index">{{ formatPlotIndex(plot.id) }}</text>

                  <view v-if="plot.status" class="plot-status-badge">
                    <text>{{ getStatusBadge(plot.status) }}</text>
                  </view>

                  <view v-if="plot.guardUntil > nowTick" class="plot-guard-badge">
                    <text>护</text>
                  </view>

                  <view v-if="!plot.crop" class="plot-empty">
                    <view class="plot-empty-ring"></view>
                    <text class="plot-empty-title">空地</text>
                    <text class="plot-empty-desc">点击播种</text>
                  </view>

                  <view v-else class="crop-stack">
                    <view class="crop-shadow-ellipse"></view>
                    <text
                      class="crop-sprite"
                      :class="{
                        matured: plot.isMatured,
                        warning: !!plot.status
                      }"
                    >
                      {{ getCropEmoji(plot) }}
                    </text>
                    <text class="crop-name">{{ getCropName(plot) }}</text>

                    <view class="crop-progress-track">
                      <view
                        class="crop-progress-fill"
                        :class="{ matured: plot.isMatured }"
                        :style="{ width: plot.progress + '%' }"
                      ></view>
                    </view>

                    <text class="crop-timer">
                      {{ plot.isMatured ? '可收获' : getRemainingText(plot) }}
                    </text>

                    <view v-if="plot.isMatured" class="crop-glow-ring"></view>
                  </view>

                  <view v-if="plot.showWater" class="water-ring water-ring-a"></view>
                  <view v-if="plot.showWater" class="water-ring water-ring-b"></view>
                  <view v-if="plot.showEffect" class="plot-effect-pop">
                    <text>{{ plot.effectText }}</text>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>

        <view class="scene-entrances">
          <view
            class="entrance-sign"
            :class="{ locked: playerLevel < 5 }"
            @tap="goToScene('farming', 5)"
          >
            <text class="entrance-icon">养</text>
            <text class="entrance-title">养殖场</text>
            <text class="entrance-desc">{{ playerLevel < 5 ? 'Lv5解锁' : '产蛋奶收益' }}</text>
          </view>
          <view
            class="entrance-sign"
            :class="{ locked: playerLevel < 5 }"
            @tap="goToScene('mining', 5)"
          >
            <text class="entrance-icon">矿</text>
            <text class="entrance-title">矿场</text>
            <text class="entrance-desc">{{ playerLevel < 5 ? 'Lv5解锁' : '稀有矿石' }}</text>
          </view>
          <view
            class="entrance-sign"
            :class="{ locked: playerLevel < 8 }"
            @tap="goToScene('fishing', 8)"
          >
            <text class="entrance-icon">渔</text>
            <text class="entrance-title">渔场</text>
            <text class="entrance-desc">{{ playerLevel < 8 ? 'Lv8解锁' : '高阶收益' }}</text>
          </view>
        </view>

        <view class="farm-summary">
          <view class="summary-card">
            <text class="summary-num">{{ emptyCount }}</text>
            <text class="summary-label">空地待播种</text>
          </view>
          <view class="summary-card">
            <text class="summary-num">{{ guardedCount }}</text>
            <text class="summary-label">已防护地块</text>
          </view>
          <view class="summary-card">
            <text class="summary-num">{{ inventoryCount }}</text>
            <text class="summary-label">仓库库存</text>
          </view>
        </view>

        <view class="bottom-padding"></view>
      </view>
    </scroll-view>

    <view class="farm-toolbar">
      <view class="toolbar-head">
        <view>
          <text class="toolbar-title">农具栏</text>
          <text class="toolbar-tip">{{ activeToolMeta.tip }}</text>
        </view>
        <view class="toolbar-current">
          <text>{{ activeToolMeta.name }}</text>
        </view>
      </view>

      <view class="toolbar-actions">
        <view
          v-for="tool in tools"
          :key="tool.id"
          class="tool-btn"
          :class="[tool.id, { active: selectedTool === tool.id }]"
          @tap="selectTool(tool.id)"
        >
          <view class="tool-icon-wrap">
            <text class="tool-icon">{{ tool.short }}</text>
          </view>
          <text class="tool-label">{{ tool.name }}</text>
        </view>
      </view>
    </view>

    <view v-if="showHarvestModal" class="modal-overlay" @tap="closeHarvestModal">
      <view class="harvest-modal" @tap.stop>
        <view class="harvest-header">
          <text class="harvest-title">收获作物</text>
          <text class="harvest-close" @tap="closeHarvestModal">×</text>
        </view>

        <view v-if="harvestTargetPlot && harvestTargetSeed" class="harvest-main">
          <view class="harvest-crop-display">
            <text class="harvest-crop-icon">{{ getCropEmoji(harvestTargetPlot) }}</text>
            <view class="harvest-crop-info">
              <text class="harvest-crop-name">{{ harvestTargetSeed.name }}</text>
              <text class="harvest-crop-desc">成熟地块可立即收成，广告收成还能拿助农值</text>
            </view>
          </view>

          <view class="harvest-actions">
            <view class="harvest-btn ad" @tap="harvestWithAd">
              <text class="harvest-btn-tag">高收益</text>
              <text class="harvest-btn-title">看广告收成</text>
              <text class="harvest-btn-desc">100% 产量 + {{ harvestBonusZhNong }} 助农值</text>
            </view>
            <view class="harvest-btn free" @tap="harvestFree">
              <text class="harvest-btn-tag light">快捷</text>
              <text class="harvest-btn-title">直接收成</text>
              <text class="harvest-btn-desc">获得 30% 产量，适合快速清地</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view v-if="showShopModal" class="modal-overlay" @tap="closeShop">
      <view class="shop-modal" @tap.stop>
        <view class="modal-header">
          <view>
            <text class="modal-title">种子商店</text>
            <text class="modal-subtitle">地块 {{ plantTargetIndex + 1 }} 准备播种</text>
          </view>
          <text class="modal-close" @tap="closeShop">×</text>
        </view>

        <scroll-view scroll-y class="modal-body">
          <view class="shop-balance">
            <text class="shop-balance-label">当前金币</text>
            <text class="shop-balance-value">{{ goldCount }}</text>
          </view>

          <view
            v-for="seed in availableSeeds"
            :key="seed.id"
            class="seed-item"
            @tap="buySeed(seed)"
          >
            <view class="seed-left">
              <view class="seed-icon-wrap">
                <text class="seed-icon">{{ seed.icon }}</text>
              </view>
              <view class="seed-info">
                <text class="seed-name">{{ seed.name }}</text>
                <text class="seed-desc">成熟 {{ formatGrowTime(seed.growthTime) }} · 产量 {{ seed.yield }}</text>
              </view>
            </view>
            <view class="seed-right">
              <text class="seed-price">{{ seed.price }} 金币</text>
              <text class="seed-exp">+{{ seed.exp }} 经验</text>
            </view>
          </view>
        </scroll-view>
      </view>
    </view>

    <view v-if="showStorageModal" class="modal-overlay" @tap="closeStorage">
      <view class="storage-modal" @tap.stop>
        <view class="modal-header">
          <view>
            <text class="modal-title">农场仓库</text>
            <text class="modal-subtitle">收成会自动归入这里</text>
          </view>
          <text class="modal-close" @tap="closeStorage">×</text>
        </view>

        <scroll-view scroll-y class="modal-body">
          <view class="storage-summary">
            <view class="storage-summary-item">
              <text class="storage-summary-num">{{ inventoryCount }}</text>
              <text class="storage-summary-label">总库存</text>
            </view>
            <view class="storage-summary-item">
              <text class="storage-summary-num">{{ inventory.length }}</text>
              <text class="storage-summary-label">作物种类</text>
            </view>
          </view>

          <view v-if="inventory.length === 0" class="empty-state">
            <text class="empty-state-title">仓库还没有收成</text>
            <text class="empty-state-desc">先去播种几块地，成熟后这里会自动累积作物</text>
          </view>

          <view v-else class="inventory-grid">
            <view
              v-for="item in inventory"
              :key="item.id"
              class="inventory-item"
            >
              <view class="inventory-icon-wrap">
                <text class="inventory-icon">{{ item.icon }}</text>
              </view>
              <text class="inventory-name">{{ item.name }}</text>
              <text class="inventory-count">x{{ item.count }}</text>
            </view>
          </view>
        </scroll-view>
      </view>
    </view>
  </view>
</template>

<script>
import {
  cropTypes,
  getCropStage,
  getCropStageIcon,
  getUserData,
  saveUserData,
  addZhNongZhi,
  addInventoryItem
} from '@/utils/index.js'

const TOTAL_PLOTS = 24
const INITIAL_UNLOCKED = 6
const TOOL_META = {
  plant: { name: '播种', short: '播', tip: '点击空地直接播种，成熟后再来收获。' },
  water: { name: '浇水', short: '水', tip: '给生长中的作物补水，立刻推进 8% 生长进度。' },
  fertilize: { name: '施肥', short: '肥', tip: '给作物施肥，推进 16% 生长进度。' },
  pest: { name: '除草除虫', short: '护', tip: '清理缺水、虫害和杂草，让地块恢复正常状态。' },
  guard: { name: '防护', short: '盾', tip: '给地块加 30 分钟防护，降低异常状态出现概率。' }
}
const STATUS_META = {
  dry: { badge: '旱', name: '缺水' },
  bug: { badge: '虫', name: '虫害' },
  weed: { badge: '草', name: '杂草' }
}

export default {
  data() {
    return {
      activeTab: 'mine',
      selectedTool: 'plant',
      playerLevel: 1,
      playerExp: 0,
      goldCount: 0,
      diamondCount: 100,
      unlockedCount: INITIAL_UNLOCKED,
      nowTick: Date.now(),

      farmPlots: [],
      inventory: [],

      showHarvestModal: false,
      showShopModal: false,
      showStorageModal: false,
      harvestTargetIndex: -1,
      plantTargetIndex: -1,

      tools: Object.keys(TOOL_META).map(id => ({ id, ...TOOL_META[id] })),
      seedList: [],

      growthTimer: null
    }
  },

  computed: {
    expMax() {
      return 100 + (this.playerLevel - 1) * 50
    },
    expPercent() {
      return Math.min(100, Math.floor((this.playerExp / this.expMax) * 100))
    },
    availableSeeds() {
      return this.seedList.filter(seed => seed.unlockLevel <= this.playerLevel)
    },
    activeToolMeta() {
      return TOOL_META[this.selectedTool] || TOOL_META.plant
    },
    plotRows() {
      return Array.from({ length: 6 }, (_, rowIndex) => (
        this.farmPlots.slice(rowIndex * 4, rowIndex * 4 + 4)
      ))
    },
    harvestTargetPlot() {
      return this.farmPlots[this.harvestTargetIndex] || null
    },
    harvestTargetSeed() {
      if (!this.harvestTargetPlot || !this.harvestTargetPlot.crop) return null
      return this.resolveSeed(this.harvestTargetPlot.crop)
    },
    harvestBonusZhNong() {
      if (!this.harvestTargetSeed) return 0
      return Math.max(1, Math.round(this.harvestTargetSeed.yield * 0.4))
    },
    inventoryCount() {
      return this.inventory.reduce((sum, item) => sum + (item.count || 0), 0)
    },
    maturedCount() {
      return this.farmPlots.filter(plot => plot.isMatured && !plot.locked).length
    },
    growingCount() {
      return this.farmPlots.filter(plot => plot.crop && !plot.isMatured && !plot.locked).length
    },
    emptyCount() {
      return this.farmPlots.filter(plot => !plot.locked && !plot.crop).length
    },
    statusCount() {
      return this.farmPlots.filter(plot => !plot.locked && !!plot.status).length
    },
    guardedCount() {
      return this.farmPlots.filter(plot => !plot.locked && (plot.guardUntil || 0) > this.nowTick).length
    }
  },

  onLoad() {
    this.initSeedList()
    this.loadUserData()
    this.startAnimations()
  },

  onShow() {
    this.loadUserData()
  },

  onUnload() {
    this.stopAnimations()
    this.persistUserData()
  },

  methods: {
    initSeedList() {
      this.seedList = cropTypes.map(crop => ({
        id: crop.id,
        name: crop.name,
        icon: crop.icon,
        price: crop.yield * 5 + crop.exp,
        growthTime: crop.growTime,
        yield: crop.yield,
        exp: crop.exp,
        unlockLevel: crop.unlockLevel || 1,
        growStages: crop.growStages || ['🌰', '🌱', '🌿', '🌳', crop.icon]
      }))
    },

    createPlot(index, overrides = {}) {
      return {
        id: index,
        crop: null,
        progress: 0,
        stage: 0,
        isMatured: false,
        plantedAt: 0,
        locked: index >= INITIAL_UNLOCKED,
        status: null,
        statusUpdatedAt: 0,
        guardUntil: 0,
        showWater: false,
        showEffect: false,
        effectText: '',
        ...overrides
      }
    },

    normalizePlots(rawPlots = []) {
      const plots = Array.from({ length: TOTAL_PLOTS }, (_, index) => {
        const raw = Array.isArray(rawPlots) ? rawPlots[index] : null
        return this.createPlot(index, raw || {})
      })

      if (!Array.isArray(rawPlots) || rawPlots.length === 0) {
        return plots
      }

      return plots.map(plot => {
        if (!plot.crop) {
          return {
            ...plot,
            progress: 0,
            stage: 0,
            isMatured: false,
            status: null
          }
        }

        return plot
      })
    },

    loadUserData() {
      const userData = getUserData()
      this.playerLevel = userData.level || 1
      this.playerExp = userData.exp || 0
      this.goldCount = this.resolveStartingGold(userData)
      this.diamondCount = userData.diamond || 100
      this.inventory = userData.inventory || []
      this.farmPlots = this.normalizePlots(userData.farmLand)
      this.refreshDerivedState()
    },

    resolveStartingGold(userData) {
      const hasFarmProgress = (
        (Array.isArray(userData.farmLand) && userData.farmLand.some(plot => plot && plot.crop)) ||
        (Array.isArray(userData.inventory) && userData.inventory.length > 0) ||
        (userData.harvestCount || 0) > 0 ||
        (userData.exp || 0) > 0 ||
        (userData.level || 1) > 1
      )

      if (!hasFarmProgress && !userData.gold) {
        return 300
      }

      return userData.gold || 0
    },

    serializePlots() {
      return this.farmPlots.map(plot => ({
        id: plot.id,
        crop: plot.crop,
        progress: plot.progress,
        stage: plot.stage,
        isMatured: plot.isMatured,
        plantedAt: plot.plantedAt,
        locked: plot.locked,
        status: plot.status,
        statusUpdatedAt: plot.statusUpdatedAt,
        guardUntil: plot.guardUntil
      }))
    },

    persistUserData() {
      const userData = getUserData()
      userData.level = this.playerLevel
      userData.exp = this.playerExp
      userData.gold = this.goldCount
      userData.diamond = this.diamondCount
      userData.inventory = this.inventory
      userData.farmLand = this.serializePlots()
      saveUserData(userData)
    },

    startAnimations() {
      this.stopAnimations()
      this.growthTimer = setInterval(() => {
        this.refreshDerivedState()
      }, 1000)
    },

    stopAnimations() {
      if (this.growthTimer) {
        clearInterval(this.growthTimer)
        this.growthTimer = null
      }
    },

    refreshDerivedState(shouldPersist = false) {
      const now = Date.now()
      this.nowTick = now
      let needSave = shouldPersist

      this.farmPlots = this.farmPlots.map(plot => {
        const next = { ...plot }

        if (!next.crop || next.locked) {
          if (!next.crop) {
            next.progress = 0
            next.stage = 0
            next.isMatured = false
            next.status = null
          }
          return next
        }

        const seed = this.resolveSeed(next.crop)
        if (!seed) return next

        const progress = this.calculateProgress(next, seed, now)
        const stage = getCropStage(seed, progress)
        const isMatured = progress >= 100

        next.progress = progress
        next.stage = stage

        if (next.isMatured !== isMatured) {
          next.isMatured = isMatured
          needSave = true
        } else {
          next.isMatured = isMatured
        }

        if (!isMatured && !next.status && (!next.guardUntil || next.guardUntil < now) && progress >= 20) {
          const idle = now - (next.statusUpdatedAt || next.plantedAt || now)
          if (idle > 15000 && Math.random() < 0.08) {
            const pool = ['dry', 'bug', 'weed']
            next.status = pool[Math.floor(Math.random() * pool.length)]
            next.statusUpdatedAt = now
            needSave = true
          }
        }

        if (isMatured && next.status) {
          next.status = null
          next.statusUpdatedAt = now
          needSave = true
        }

        return next
      })

      this.unlockedCount = this.farmPlots.filter(plot => !plot.locked).length

      if (needSave) {
        this.persistUserData()
      }
    },

    calculateProgress(plot, seed, now = Date.now()) {
      if (!plot.plantedAt) return 0
      const elapsed = Math.max(0, now - plot.plantedAt)
      return Math.min(100, Number(((elapsed / seed.growthTime) * 100).toFixed(1)))
    },

    resolveSeed(id) {
      return this.seedList.find(seed => seed.id === id)
    },

    plotClasses(plot) {
      return {
        locked: plot.locked,
        empty: !plot.locked && !plot.crop,
        growing: !plot.locked && plot.crop && !plot.isMatured,
        matured: !plot.locked && plot.isMatured,
        warning: !plot.locked && !!plot.status
      }
    },

    getCropEmoji(plot) {
      const seed = this.resolveSeed(plot.crop)
      if (!seed) return '🌱'
      return getCropStageIcon(seed, plot.progress)
    },

    getCropName(plot) {
      const seed = this.resolveSeed(plot.crop)
      return seed ? seed.name : '作物'
    },

    getRemainingText(plot) {
      const seed = this.resolveSeed(plot.crop)
      if (!seed || !plot.plantedAt) return '等待播种'
      const remain = Math.max(0, seed.growthTime - (this.nowTick - plot.plantedAt))
      if (remain < 60000) {
        return `${Math.ceil(remain / 1000)} 秒`
      }
      return `${Math.ceil(remain / 60000)} 分钟`
    },

    getStatusBadge(status) {
      return STATUS_META[status] ? STATUS_META[status].badge : '!'
    },

    formatPlotIndex(index) {
      return String(index + 1).padStart(2, '0')
    },

    formatGrowTime(ms) {
      if (ms < 60000) return `${Math.floor(ms / 1000)} 秒`
      return `${Math.floor(ms / 60000)} 分钟`
    },

    showPlotEffect(index, effectText, withWater = false) {
      const plot = this.farmPlots[index]
      if (!plot) return

      plot.effectText = effectText
      plot.showEffect = true
      plot.showWater = withWater

      setTimeout(() => {
        if (!this.farmPlots[index]) return
        this.farmPlots[index].showEffect = false
        this.farmPlots[index].effectText = ''
      }, 900)

      if (withWater) {
        setTimeout(() => {
          if (!this.farmPlots[index]) return
          this.farmPlots[index].showWater = false
        }, 1300)
      }
    },

    switchTab(tab) {
      if (tab === 'friend') {
        uni.showToast({ title: '好友农场下一版补上偷菜互动', icon: 'none' })
        return
      }
      this.activeTab = tab
    },

    selectTool(toolId) {
      this.selectedTool = toolId
      uni.showToast({ title: `${TOOL_META[toolId].name}已就位`, icon: 'none' })
    },

    handlePlotTap(index) {
      const plot = this.farmPlots[index]
      if (!plot) return

      if (plot.locked) {
        uni.showToast({ title: '继续升级，下一块地很快就开', icon: 'none' })
        return
      }

      if (this.selectedTool === 'water') {
        this.waterPlot(index)
        return
      }

      if (this.selectedTool === 'fertilize') {
        this.fertilizePlot(index)
        return
      }

      if (this.selectedTool === 'pest') {
        this.cleanPlot(index)
        return
      }

      if (this.selectedTool === 'guard') {
        this.guardPlot(index)
        return
      }

      if (!plot.crop) {
        this.openShop(index)
        return
      }

      if (plot.isMatured) {
        this.harvestTargetIndex = index
        this.showHarvestModal = true
        return
      }

      if (plot.status) {
        uni.showToast({ title: `这块地有${STATUS_META[plot.status].name}，先护理更划算`, icon: 'none' })
        return
      }

      uni.showToast({ title: '作物生长中，切换浇水或施肥会更高效', icon: 'none' })
    },

    openShop(index) {
      this.plantTargetIndex = index
      this.showShopModal = true
    },

    closeShop() {
      this.showShopModal = false
      this.plantTargetIndex = -1
    },

    buySeed(seed) {
      const targetIndex = this.plantTargetIndex
      const plot = this.farmPlots[targetIndex]

      if (!plot || plot.locked) {
        uni.showToast({ title: '地块不可用', icon: 'none' })
        return
      }

      if (plot.crop) {
        uni.showToast({ title: '这块地已经播种了', icon: 'none' })
        return
      }

      if (this.goldCount < seed.price) {
        uni.showToast({ title: '金币不够，先收一轮成熟作物', icon: 'none' })
        return
      }

      this.goldCount -= seed.price
      this.farmPlots[targetIndex] = this.createPlot(targetIndex, {
        locked: false,
        crop: seed.id,
        plantedAt: Date.now()
      })

      this.closeShop()
      this.showPlotEffect(targetIndex, '已播种')
      this.refreshDerivedState(true)
      uni.showToast({ title: `${seed.name} 已播下`, icon: 'success' })
    },

    waterPlot(index) {
      const plot = this.farmPlots[index]
      if (!plot.crop) {
        uni.showToast({ title: '先播种，再浇水', icon: 'none' })
        return
      }
      if (plot.isMatured) {
        uni.showToast({ title: '已经成熟，直接收成吧', icon: 'none' })
        return
      }

      const seed = this.resolveSeed(plot.crop)
      plot.plantedAt = Math.max(0, plot.plantedAt - seed.growthTime * 0.08)
      if (plot.status === 'dry') {
        plot.status = null
      }
      plot.statusUpdatedAt = Date.now()
      this.showPlotEffect(index, '+8%', true)
      this.refreshDerivedState(true)
      uni.showToast({ title: '浇水完成，长势更好了', icon: 'success' })
    },

    fertilizePlot(index) {
      const plot = this.farmPlots[index]
      if (!plot.crop) {
        uni.showToast({ title: '空地不需要施肥', icon: 'none' })
        return
      }
      if (plot.isMatured) {
        uni.showToast({ title: '这块地已经可以收了', icon: 'none' })
        return
      }

      const seed = this.resolveSeed(plot.crop)
      plot.plantedAt = Math.max(0, plot.plantedAt - seed.growthTime * 0.16)
      plot.statusUpdatedAt = Date.now()
      this.showPlotEffect(index, '+16%')
      this.refreshDerivedState(true)
      uni.showToast({ title: '施肥完成，成熟更快了', icon: 'success' })
    },

    cleanPlot(index) {
      const plot = this.farmPlots[index]
      if (!plot.crop) {
        uni.showToast({ title: '空地很干净', icon: 'none' })
        return
      }

      if (!plot.status) {
        uni.showToast({ title: '这块地状态良好，不需要处理', icon: 'none' })
        return
      }

      plot.status = null
      plot.statusUpdatedAt = Date.now()
      this.showPlotEffect(index, '已护理')
      this.refreshDerivedState(true)
      uni.showToast({ title: '地块已恢复健康状态', icon: 'success' })
    },

    guardPlot(index) {
      const plot = this.farmPlots[index]
      if (!plot.crop && !plot.locked) {
        plot.guardUntil = Date.now() + 30 * 60 * 1000
        plot.status = null
        plot.statusUpdatedAt = Date.now()
        this.showPlotEffect(index, '已防护')
        this.refreshDerivedState(true)
        uni.showToast({ title: '已为这块地加上防护', icon: 'success' })
        return
      }

      if (plot.locked) {
        uni.showToast({ title: '未解锁地块无法布防', icon: 'none' })
        return
      }

      plot.guardUntil = Date.now() + 30 * 60 * 1000
      plot.status = null
      plot.statusUpdatedAt = Date.now()
      this.showPlotEffect(index, '30分钟')
      this.refreshDerivedState(true)
      uni.showToast({ title: '防护已生效 30 分钟', icon: 'success' })
    },

    closeHarvestModal() {
      this.showHarvestModal = false
      this.harvestTargetIndex = -1
    },

    harvestWithAd() {
      this.doHarvest(1, true)
    },

    harvestFree() {
      this.doHarvest(0.3, false)
    },

    doHarvest(rate, withAd) {
      const targetIndex = this.harvestTargetIndex
      const plot = this.farmPlots[targetIndex]
      if (!plot || !plot.crop) return

      const seed = this.resolveSeed(plot.crop)
      if (!seed) return

      const yieldCount = Math.max(1, Math.floor(seed.yield * rate))
      const goldReward = yieldCount * (withAd ? 4 : 2)
      const expReward = Math.max(1, Math.floor(seed.exp * (withAd ? 1.3 : rate)))

      const bag = { inventory: this.inventory }
      addInventoryItem(bag, {
        id: seed.id,
        name: seed.name,
        icon: seed.icon,
        source: 'farm'
      }, yieldCount)
      this.inventory = bag.inventory

      this.goldCount += goldReward
      this.gainExp(expReward)

      let rewardText = `获得 ${yieldCount} 个${seed.name}`
      if (withAd) {
        addZhNongZhi(this.harvestBonusZhNong, 'task', 'youliang')
        rewardText += `，并增加 ${this.harvestBonusZhNong} 助农值`
      }

      this.farmPlots[targetIndex] = this.createPlot(targetIndex, { locked: false })
      this.persistUserData()
      this.showPlotEffect(targetIndex, '收获')
      this.closeHarvestModal()
      uni.showToast({ title: rewardText, icon: 'none' })
    },

    gainExp(amount) {
      this.playerExp += amount
      let levelUpCount = 0

      while (this.playerExp >= this.expMax) {
        this.playerExp -= this.expMax
        this.playerLevel += 1
        levelUpCount += 1
        this.unlockPlot(2)
      }

      if (levelUpCount > 0) {
        uni.showToast({ title: `升级到 Lv.${this.playerLevel}`, icon: 'success' })
      }
    },

    unlockPlot(count = 1) {
      let remaining = count
      this.farmPlots = this.farmPlots.map(plot => {
        if (remaining > 0 && plot.locked) {
          remaining -= 1
          return this.createPlot(plot.id, { locked: false })
        }
        return plot
      })
      this.unlockedCount = this.farmPlots.filter(plot => !plot.locked).length
    },

    openStorage() {
      this.showStorageModal = true
    },

    closeStorage() {
      this.showStorageModal = false
    },

    goToScene(scene, requiredLevel) {
      if (this.playerLevel < requiredLevel) {
        uni.showToast({ title: `等级不足，Lv.${requiredLevel} 后开放`, icon: 'none' })
        return
      }

      const pageMap = {
        farming: '/pages/farming/farming',
        mining: '/pages/mining/mining',
        fishing: '/pages/fishing/fishing'
      }
      uni.navigateTo({ url: pageMap[scene] })
    }
  }
}
</script>

<style lang="scss">
$green-dark: #3d6a2b;
$green-main: #5a8f36;
$green-light: #cfe99d;
$green-soft: #eff8da;
$sky-top: #8ecdf5;
$sky-bottom: #f5fbff;
$soil-top: #c98b4b;
$soil-bottom: #8f5d30;
$wood: #9a6d39;
$wood-light: #dcb681;
$warning: #ffcf6f;

.farm-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #edf7ff 0%, #e9f4dc 32%, #b5db86 100%);
  overflow: hidden;
}

.farm-topbar {
  padding: calc(var(--status-bar-height, 44px) + 16rpx) 24rpx 16rpx;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.92) 0%, rgba(250, 255, 243, 0.8) 100%);
  box-shadow: 0 12rpx 28rpx rgba(63, 104, 57, 0.08);
  z-index: 20;
}

.farm-tab-bar {
  display: flex;
  gap: 16rpx;
  margin-bottom: 18rpx;
}

.farm-tab {
  min-width: 168rpx;
  padding: 16rpx 0;
  border-radius: 999rpx;
  text-align: center;
  background: rgba(255, 255, 255, 0.7);
  color: #68804b;
  font-size: 26rpx;
  font-weight: 600;
  border: 2rpx solid rgba(98, 145, 57, 0.08);

  &.active {
    background: linear-gradient(180deg, #8ed05a 0%, #5f972f 100%);
    color: #ffffff;
    box-shadow: 0 10rpx 18rpx rgba(80, 131, 43, 0.22);
  }
}

.farm-status-card {
  padding: 24rpx;
  border-radius: 28rpx;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(244, 251, 228, 0.96) 100%);
  border: 2rpx solid rgba(150, 191, 104, 0.28);
  box-shadow: 0 16rpx 32rpx rgba(74, 118, 38, 0.12);
}

.status-main,
.status-meta,
.resource-strip,
.exp-text-row,
.field-board-head,
.toolbar-head,
.modal-header,
.seed-item,
.seed-left,
.seed-right,
.storage-summary {
  display: flex;
  align-items: center;
}

.status-main,
.field-board-head,
.toolbar-head,
.modal-header {
  justify-content: space-between;
}

.status-title-wrap {
  display: flex;
  flex-direction: column;
  gap: 6rpx;
}

.status-title {
  font-size: 34rpx;
  font-weight: 700;
  color: #284510;
}

.status-subtitle,
.field-subtitle,
.exp-hint,
.modal-subtitle {
  font-size: 22rpx;
  color: #6f8460;
}

.status-bag-btn {
  min-width: 132rpx;
  padding: 14rpx 18rpx;
  border-radius: 24rpx;
  background: linear-gradient(180deg, #7f532f 0%, #5d3818 100%);
  color: #fff6e1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10rpx;
  box-shadow: inset 0 2rpx 0 rgba(255, 255, 255, 0.24);
}

.bag-btn-label,
.bag-btn-count,
.resource-value,
.meta-value,
.field-stat-num,
.summary-num,
.storage-summary-num {
  font-weight: 700;
}

.bag-btn-label,
.resource-name,
.meta-label,
.field-stat-label,
.summary-label,
.storage-summary-label {
  font-size: 22rpx;
}

.status-meta,
.resource-strip {
  gap: 12rpx;
  margin-top: 18rpx;
}

.meta-pill {
  flex: 1;
  padding: 14rpx 16rpx;
  border-radius: 20rpx;
  background: rgba(221, 240, 185, 0.58);
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.meta-value {
  color: #32520c;
  font-size: 28rpx;
}

.meta-label,
.resource-name,
.field-stat-label,
.summary-label,
.storage-summary-label {
  color: #68804b;
}

.resource-card {
  flex: 1;
  padding: 16rpx;
  border-radius: 22rpx;
  display: flex;
  flex-direction: column;
  gap: 6rpx;

  &.gold {
    background: linear-gradient(180deg, #fff1b8 0%, #ffd36f 100%);
  }

  &.diamond {
    background: linear-gradient(180deg, #e7f8ff 0%, #b2e5ff 100%);
  }

  &.vitality {
    background: linear-gradient(180deg, #eff9d4 0%, #cde797 100%);
  }
}

.resource-value {
  font-size: 30rpx;
  color: #5d3f09;
}

.exp-panel {
  margin-top: 18rpx;
  padding: 18rpx 20rpx;
  border-radius: 24rpx;
  background: rgba(239, 248, 218, 0.9);
}

.exp-text-row {
  justify-content: space-between;
  margin-bottom: 10rpx;
}

.exp-title,
.exp-value,
.field-title,
.toolbar-title,
.modal-title,
.harvest-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #29460c;
}

.exp-bar {
  height: 22rpx;
  border-radius: 999rpx;
  overflow: hidden;
  background: rgba(77, 126, 33, 0.16);
}

.exp-fill {
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #82d85c 0%, #4b8b26 100%);
  box-shadow: 0 4rpx 10rpx rgba(93, 151, 47, 0.3);
}

.farm-main {
  flex: 1;
}

.farm-scene {
  position: relative;
  min-height: 100%;
}

.scene-sky {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 320rpx;
  background: linear-gradient(180deg, $sky-top 0%, #b9e2ff 46%, $sky-bottom 100%);
  overflow: hidden;
}

.sun-halo {
  position: absolute;
  top: 36rpx;
  right: 44rpx;
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 248, 174, 0.95) 0%, rgba(255, 224, 118, 0.5) 45%, rgba(255, 224, 118, 0) 72%);
}

.cloud,
.cloud::before,
.cloud::after,
.smoke {
  position: absolute;
  border-radius: 999rpx;
}

.cloud {
  height: 34rpx;
  background: rgba(255, 255, 255, 0.92);
  animation: cloudMove 18s linear infinite;

  &::before,
  &::after {
    content: '';
    background: rgba(255, 255, 255, 0.92);
  }

  &::before {
    width: 44rpx;
    height: 44rpx;
    left: 18rpx;
    top: -12rpx;
  }

  &::after {
    width: 54rpx;
    height: 54rpx;
    right: 18rpx;
    top: -16rpx;
  }
}

.cloud-a {
  width: 120rpx;
  top: 58rpx;
  left: 52rpx;
}

.cloud-b {
  width: 150rpx;
  top: 112rpx;
  right: 140rpx;
  animation-duration: 22s;
}

.cloud-c {
  width: 102rpx;
  top: 148rpx;
  right: 36rpx;
  animation-duration: 26s;
}

.bird,
.bird::before {
  position: absolute;
  width: 22rpx;
  height: 10rpx;
  border-top: 3rpx solid rgba(55, 92, 124, 0.56);
  border-radius: 50%;
}

.bird::before {
  content: '';
  left: 18rpx;
  top: -3rpx;
}

.bird-a {
  top: 70rpx;
  left: 260rpx;
}

.bird-b {
  top: 130rpx;
  left: 340rpx;
}

.scene-hills {
  position: absolute;
  left: 0;
  right: 0;
  top: 214rpx;
  height: 180rpx;
}

.hill {
  position: absolute;
  bottom: 0;
  border-radius: 50% 50% 0 0;
}

.hill-back {
  left: -8%;
  width: 56%;
  height: 110rpx;
  background: #7ebc87;
}

.hill-middle {
  left: 28%;
  width: 48%;
  height: 138rpx;
  background: #6fac6f;
}

.hill-front {
  right: -8%;
  width: 52%;
  height: 120rpx;
  background: #5a9b57;
}

.scene-yard {
  position: relative;
  padding-top: 208rpx;
  height: 380rpx;
  background: linear-gradient(180deg, rgba(184, 222, 146, 0) 0%, #a0d074 38%, #7fbc51 100%);
}

.farmhouse {
  position: absolute;
  top: 126rpx;
  right: 56rpx;
  width: 172rpx;
  height: 156rpx;
}

.farmhouse-roof {
  position: absolute;
  top: 0;
  left: 10rpx;
  width: 150rpx;
  height: 68rpx;
  background: linear-gradient(180deg, #cd5b38 0%, #93331c 100%);
  border-radius: 18rpx 18rpx 8rpx 8rpx;
  transform: skewX(-10deg);
}

.farmhouse-body {
  position: absolute;
  left: 22rpx;
  bottom: 0;
  width: 132rpx;
  height: 104rpx;
  background: linear-gradient(180deg, #fff5d7 0%, #f5d9a7 100%);
  border-radius: 12rpx;
  box-shadow: inset 0 -10rpx 0 rgba(211, 164, 91, 0.28);
}

.farmhouse-door,
.farmhouse-window,
.farmhouse-chimney {
  position: absolute;
}

.farmhouse-door {
  bottom: 0;
  left: 74rpx;
  width: 30rpx;
  height: 54rpx;
  background: #8b5526;
  border-radius: 10rpx 10rpx 0 0;
}

.farmhouse-window {
  top: 80rpx;
  width: 24rpx;
  height: 24rpx;
  border-radius: 8rpx;
  background: #83c8f4;

  &.left {
    left: 48rpx;
  }

  &.right {
    right: 40rpx;
  }
}

.farmhouse-chimney {
  top: 8rpx;
  right: 26rpx;
  width: 18rpx;
  height: 36rpx;
  border-radius: 6rpx;
  background: #f6d2a9;
}

.smoke {
  width: 18rpx;
  height: 18rpx;
  background: rgba(255, 255, 255, 0.72);
  animation: smokeUp 3s ease-in-out infinite;
}

.smoke-a {
  top: -18rpx;
  right: 20rpx;
}

.smoke-b {
  top: -4rpx;
  right: 2rpx;
  animation-delay: 1.2s;
}

.pond-wrap {
  position: absolute;
  top: 188rpx;
  left: 34rpx;
  width: 170rpx;
  height: 96rpx;
}

.pond-water {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, #d8fbff 0%, #64c8ef 46%, #368ec8 100%);
  transform: rotate(-8deg);
  box-shadow: 0 8rpx 24rpx rgba(37, 117, 165, 0.22);
}

.pond-shine {
  position: absolute;
  top: 18rpx;
  left: 42rpx;
  width: 72rpx;
  height: 16rpx;
  border-radius: 999rpx;
  background: rgba(255, 255, 255, 0.46);
  transform: rotate(-10deg);
}

.tree-group {
  position: absolute;
  top: 130rpx;
  left: 200rpx;
  display: flex;
  gap: 18rpx;
}

.tree {
  position: relative;
  width: 54rpx;
  height: 120rpx;

  &::before,
  &::after {
    content: '';
    position: absolute;
  }

  &::before {
    left: 18rpx;
    bottom: 0;
    width: 16rpx;
    height: 44rpx;
    border-radius: 10rpx;
    background: #7e552e;
  }

  &::after {
    left: 0;
    top: 0;
    width: 54rpx;
    height: 68rpx;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 32%, #dff7b3 0%, #8ad15c 52%, #4d8d2b 100%);
    box-shadow: 0 8rpx 18rpx rgba(63, 104, 57, 0.16);
  }
}

.tree-b {
  transform: translateY(14rpx) scale(0.92);
}

.tree-c {
  transform: scale(1.08);
}

.field-board {
  position: relative;
  z-index: 2;
  margin: 0 20rpx;
  margin-top: -28rpx;
  padding: 28rpx 20rpx 24rpx;
  border-radius: 30rpx;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.88) 0%, rgba(247, 254, 233, 0.9) 100%);
  border: 2rpx solid rgba(163, 203, 107, 0.3);
  box-shadow: 0 18rpx 34rpx rgba(74, 118, 38, 0.14);
}

.field-stats {
  display: flex;
  gap: 12rpx;
}

.field-stat-item,
.summary-card,
.storage-summary-item {
  padding: 14rpx 16rpx;
  border-radius: 20rpx;
  background: rgba(225, 243, 195, 0.8);
  display: flex;
  flex-direction: column;
  gap: 4rpx;
  align-items: center;
}

.field-stat-num,
.summary-num,
.storage-summary-num {
  color: #2d5009;
  font-size: 28rpx;
}

.plot-rows {
  margin-top: 26rpx;
}

.plot-row {
  display: flex;
  justify-content: center;
  gap: 14rpx;
  margin-bottom: 14rpx;

  &.row-0 { transform: scale(0.88); }
  &.row-1 { transform: scale(0.92); }
  &.row-2 { transform: scale(0.96); }
  &.row-4 { transform: scale(1.03); }
  &.row-5 { transform: scale(1.06); }
}

.plot-cell {
  position: relative;
  width: 150rpx;
  height: 118rpx;
  border-radius: 30rpx;
  overflow: hidden;
  transition: transform 0.18s ease, box-shadow 0.18s ease;

  &:active {
    transform: translateY(2rpx) scale(0.98);
  }

  &.warning {
    animation: warningPulse 1.8s ease-in-out infinite;
  }
}

.plot-shadow,
.plot-base,
.plot-ridge,
.plot-empty-ring,
.crop-progress-track,
.crop-glow-ring,
.water-ring,
.water-ring::before,
.water-ring::after {
  position: absolute;
}

.plot-shadow {
  left: 18rpx;
  right: 18rpx;
  bottom: 10rpx;
  height: 20rpx;
  border-radius: 50%;
  background: rgba(43, 75, 20, 0.2);
  filter: blur(6rpx);
}

.plot-base {
  inset: 10rpx 8rpx 18rpx;
  border-radius: 30rpx;
  background: linear-gradient(180deg, $soil-top 0%, $soil-bottom 100%);
  box-shadow:
    inset 0 10rpx 0 rgba(255, 214, 153, 0.28),
    inset 0 -14rpx 0 rgba(100, 53, 18, 0.22),
    0 10rpx 22rpx rgba(95, 55, 21, 0.22);
}

.plot-ridge {
  left: 28rpx;
  right: 28rpx;
  height: 8rpx;
  border-radius: 999rpx;
  background: rgba(255, 228, 188, 0.22);

  &.ridge-a {
    top: 32rpx;
  }

  &.ridge-b {
    top: 54rpx;
  }
}

.plot-lock-mask {
  position: absolute;
  inset: 10rpx 8rpx 18rpx;
  border-radius: 30rpx;
  background: linear-gradient(180deg, rgba(121, 141, 109, 0.9) 0%, rgba(86, 104, 73, 0.92) 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.lock-title {
  font-size: 24rpx;
  font-weight: 700;
  color: #ffffff;
}

.lock-desc {
  margin-top: 8rpx;
  font-size: 20rpx;
  color: rgba(255, 255, 255, 0.72);
}

.plot-content {
  position: absolute;
  inset: 10rpx 8rpx 18rpx;
  border-radius: 30rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.plot-index,
.plot-status-badge,
.plot-guard-badge,
.crop-name,
.crop-timer,
.plot-empty-title,
.plot-empty-desc,
.plot-effect-pop,
.entrance-title,
.entrance-desc,
.harvest-btn-tag,
.harvest-btn-title,
.harvest-btn-desc,
.seed-name,
.seed-desc,
.seed-price,
.seed-exp,
.inventory-name,
.inventory-count,
.empty-state-title,
.empty-state-desc {
  text-align: center;
}

.plot-index {
  position: absolute;
  top: 10rpx;
  left: 14rpx;
  font-size: 18rpx;
  color: rgba(255, 250, 240, 0.9);
}

.plot-status-badge,
.plot-guard-badge {
  position: absolute;
  top: 10rpx;
  right: 12rpx;
  min-width: 38rpx;
  height: 38rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20rpx;
  font-weight: 700;
}

.plot-status-badge {
  background: linear-gradient(180deg, #ffd97f 0%, #ffb92f 100%);
  color: #734800;
}

.plot-guard-badge {
  right: 54rpx;
  background: linear-gradient(180deg, #dff2ff 0%, #7fbcff 100%);
  color: #154a82;
}

.plot-empty,
.crop-stack,
.harvest-crop-display,
.harvest-crop-info,
.harvest-actions,
.shop-balance,
.seed-info,
.inventory-grid,
.inventory-item,
.empty-state {
  display: flex;
}

.plot-empty,
.crop-stack,
.harvest-crop-info,
.harvest-actions,
.seed-info,
.inventory-item,
.empty-state {
  flex-direction: column;
}

.plot-empty {
  align-items: center;
  justify-content: center;
  gap: 8rpx;
}

.plot-empty-ring {
  width: 56rpx;
  height: 56rpx;
  border: 4rpx dashed rgba(255, 242, 207, 0.72);
  border-radius: 50%;
  top: 18rpx;
}

.plot-empty-title {
  margin-top: 18rpx;
  font-size: 24rpx;
  font-weight: 700;
  color: #fff7e4;
}

.plot-empty-desc {
  font-size: 20rpx;
  color: rgba(255, 247, 228, 0.7);
}

.crop-stack {
  position: relative;
  align-items: center;
  width: 100%;
  height: 100%;
  justify-content: center;
}

.crop-shadow-ellipse {
  position: absolute;
  bottom: 26rpx;
  width: 70rpx;
  height: 20rpx;
  border-radius: 50%;
  background: rgba(26, 54, 10, 0.2);
  filter: blur(4rpx);
}

.crop-sprite {
  position: relative;
  z-index: 2;
  font-size: 54rpx;
  animation: cropFloat 2.6s ease-in-out infinite;

  &.matured {
    font-size: 58rpx;
    animation-duration: 1.6s;
  }

  &.warning {
    animation-duration: 1.2s;
  }
}

.crop-name {
  position: relative;
  z-index: 2;
  margin-top: 2rpx;
  font-size: 18rpx;
  color: #fff9f0;
  font-weight: 600;
}

.crop-progress-track {
  left: 18rpx;
  right: 18rpx;
  bottom: 22rpx;
  height: 10rpx;
  border-radius: 999rpx;
  overflow: hidden;
  background: rgba(255, 248, 232, 0.26);
}

.crop-progress-fill {
  height: 100%;
  border-radius: 999rpx;
  background: linear-gradient(90deg, #b6f869 0%, #65c12f 100%);

  &.matured {
    background: linear-gradient(90deg, #ffe98a 0%, #ffbe29 100%);
  }
}

.crop-timer {
  position: absolute;
  bottom: 8rpx;
  left: 0;
  right: 0;
  font-size: 18rpx;
  color: rgba(255, 250, 240, 0.86);
}

.crop-glow-ring {
  width: 92rpx;
  height: 92rpx;
  top: 10rpx;
  border-radius: 50%;
  border: 4rpx solid rgba(255, 233, 129, 0.7);
  box-shadow: 0 0 18rpx rgba(255, 223, 93, 0.5);
}

.water-ring {
  inset: 18rpx;
  border-radius: 50%;
  border: 3rpx solid rgba(134, 214, 255, 0.54);
  animation: ripple 1.1s ease-out forwards;

  &.water-ring-b {
    animation-delay: 0.18s;
  }
}

.plot-effect-pop {
  position: absolute;
  top: 28rpx;
  left: 0;
  right: 0;
  font-size: 22rpx;
  color: #fff4d1;
  font-weight: 700;
  animation: effectUp 0.9s ease forwards;
}

.scene-entrances,
.farm-summary,
.toolbar-actions,
.shop-balance,
.storage-summary,
.inventory-grid {
  display: flex;
  gap: 14rpx;
}

.scene-entrances,
.farm-summary {
  position: relative;
  z-index: 2;
  margin: 18rpx 20rpx 0;
}

.entrance-sign {
  flex: 1;
  padding: 20rpx 16rpx;
  border-radius: 26rpx;
  background: linear-gradient(180deg, $wood-light 0%, $wood 100%);
  box-shadow:
    inset 0 8rpx 0 rgba(255, 241, 214, 0.3),
    0 12rpx 20rpx rgba(91, 57, 26, 0.18);
  border: 2rpx solid rgba(111, 67, 27, 0.16);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;

  &.locked {
    opacity: 0.56;
  }
}

.entrance-icon {
  width: 54rpx;
  height: 54rpx;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.26);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  font-weight: 700;
  color: #5f3915;
}

.entrance-title {
  font-size: 24rpx;
  font-weight: 700;
  color: #4d2d0e;
}

.entrance-desc {
  font-size: 20rpx;
  color: rgba(77, 45, 14, 0.7);
}

.summary-card,
.storage-summary-item {
  flex: 1;
}

.farm-toolbar {
  padding: 20rpx 20rpx calc(20rpx + env(safe-area-inset-bottom, 0));
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(246, 252, 232, 0.96) 100%);
  border-top: 2rpx solid rgba(140, 178, 89, 0.2);
  box-shadow: 0 -12rpx 28rpx rgba(74, 118, 38, 0.12);
  z-index: 10;
}

.toolbar-tip {
  display: block;
  margin-top: 6rpx;
  font-size: 22rpx;
  color: #72855e;
}

.toolbar-current {
  min-width: 132rpx;
  padding: 14rpx 18rpx;
  border-radius: 22rpx;
  background: rgba(225, 243, 195, 0.8);
  text-align: center;
  font-size: 24rpx;
  font-weight: 700;
  color: #2f500c;
}

.toolbar-actions {
  margin-top: 18rpx;
  justify-content: space-between;
}

.tool-btn {
  flex: 1;
  min-width: 0;
  padding: 12rpx 8rpx;
  border-radius: 24rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  background: rgba(239, 248, 218, 0.72);
  transition: transform 0.18s ease, background 0.18s ease;

  &:active {
    transform: scale(0.98);
  }

  &.active {
    background: linear-gradient(180deg, #8ed05a 0%, #5f972f 100%);
    box-shadow: 0 10rpx 16rpx rgba(80, 131, 43, 0.18);

    .tool-icon-wrap {
      background: rgba(255, 255, 255, 0.2);
      color: #ffffff;
    }

    .tool-label {
      color: #ffffff;
      font-weight: 700;
    }
  }
}

.tool-icon-wrap {
  width: 58rpx;
  height: 58rpx;
  border-radius: 18rpx;
  background: rgba(132, 187, 73, 0.16);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #46701f;
}

.tool-icon {
  font-size: 22rpx;
  font-weight: 700;
}

.tool-label {
  font-size: 22rpx;
  color: #58703b;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(19, 36, 7, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 60;
}

.harvest-modal,
.shop-modal,
.storage-modal {
  width: 680rpx;
  max-height: 78vh;
  border-radius: 30rpx;
  overflow: hidden;
  background: linear-gradient(180deg, #ffffff 0%, #f7fde9 100%);
  box-shadow: 0 22rpx 50rpx rgba(26, 42, 8, 0.24);
}

.harvest-modal {
  padding: 26rpx 24rpx 28rpx;
}

.harvest-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.harvest-close,
.modal-close {
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  background: rgba(95, 151, 47, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  color: #4d7b22;
}

.harvest-main {
  margin-top: 24rpx;
}

.harvest-crop-display {
  align-items: center;
  gap: 20rpx;
  padding: 22rpx;
  border-radius: 24rpx;
  background: rgba(232, 248, 205, 0.88);
}

.harvest-crop-icon {
  width: 112rpx;
  height: 112rpx;
  border-radius: 28rpx;
  background: rgba(255, 255, 255, 0.72);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 64rpx;
}

.harvest-crop-info {
  flex: 1;
  gap: 8rpx;
}

.harvest-crop-name {
  font-size: 30rpx;
  font-weight: 700;
  color: #29460c;
}

.harvest-crop-desc {
  font-size: 22rpx;
  color: #6e845e;
}

.harvest-actions {
  gap: 14rpx;
  margin-top: 18rpx;
}

.harvest-btn {
  padding: 22rpx 18rpx;
  border-radius: 24rpx;
  display: flex;
  flex-direction: column;
  gap: 8rpx;

  &.ad {
    background: linear-gradient(180deg, #89d457 0%, #5f972f 100%);
    color: #ffffff;
  }

  &.free {
    background: rgba(239, 248, 218, 0.96);
  }
}

.harvest-btn-tag {
  font-size: 18rpx;
  color: rgba(255, 255, 255, 0.8);

  &.light {
    color: #5c742e;
  }
}

.harvest-btn-title {
  font-size: 28rpx;
  font-weight: 700;

  .free & {
    color: #29460c;
  }
}

.harvest-btn-desc {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.82);

  .free & {
    color: #6e845e;
  }
}

.modal-header {
  padding: 24rpx;
  border-bottom: 2rpx solid rgba(138, 184, 83, 0.14);
}

.modal-body {
  max-height: 58vh;
  padding: 18rpx 20rpx 24rpx;
}

.shop-balance {
  justify-content: space-between;
  padding: 18rpx 20rpx;
  border-radius: 22rpx;
  background: rgba(232, 248, 205, 0.88);
  margin-bottom: 18rpx;
}

.shop-balance-label {
  font-size: 22rpx;
  color: #68804b;
}

.shop-balance-value {
  font-size: 30rpx;
  font-weight: 700;
  color: #5c3c0b;
}

.seed-item {
  justify-content: space-between;
  padding: 18rpx;
  border-radius: 24rpx;
  background: rgba(255, 255, 255, 0.92);
  border: 2rpx solid rgba(150, 191, 104, 0.18);
  box-shadow: 0 10rpx 20rpx rgba(74, 118, 38, 0.06);
  margin-bottom: 14rpx;
}

.seed-left {
  gap: 16rpx;
  flex: 1;
}

.seed-icon-wrap,
.inventory-icon-wrap {
  width: 72rpx;
  height: 72rpx;
  border-radius: 22rpx;
  background: rgba(232, 248, 205, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
}

.seed-icon {
  font-size: 40rpx;
}

.seed-info {
  justify-content: center;
  gap: 6rpx;
}

.seed-name {
  font-size: 28rpx;
  font-weight: 700;
  color: #29460c;
}

.seed-desc,
.seed-exp {
  font-size: 22rpx;
  color: #72855e;
}

.seed-right {
  flex-direction: column;
  gap: 6rpx;
  align-items: flex-end;
  justify-content: center;
}

.seed-price {
  font-size: 24rpx;
  font-weight: 700;
  color: #7a4d13;
}

.storage-summary {
  margin-bottom: 18rpx;
}

.empty-state {
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  min-height: 260rpx;
  padding: 20rpx;
}

.empty-state-title {
  font-size: 28rpx;
  font-weight: 700;
  color: #29460c;
}

.empty-state-desc {
  font-size: 22rpx;
  color: #6e845e;
}

.inventory-grid {
  flex-wrap: wrap;
}

.inventory-item {
  width: calc(33.333% - 10rpx);
  padding: 18rpx 10rpx;
  border-radius: 22rpx;
  background: rgba(255, 255, 255, 0.94);
  border: 2rpx solid rgba(150, 191, 104, 0.16);
  align-items: center;
  gap: 10rpx;
}

.inventory-icon {
  font-size: 40rpx;
}

.inventory-name {
  font-size: 22rpx;
  color: #355711;
}

.inventory-count {
  font-size: 24rpx;
  font-weight: 700;
  color: #5f972f;
}

.bottom-padding {
  height: 140rpx;
}

@keyframes cloudMove {
  0% { transform: translateX(0); }
  50% { transform: translateX(18rpx); }
  100% { transform: translateX(0); }
}

@keyframes smokeUp {
  0% { transform: translateY(0) scale(0.7); opacity: 0.6; }
  100% { transform: translateY(-38rpx) scale(1.8); opacity: 0; }
}

@keyframes cropFloat {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6rpx); }
}

@keyframes ripple {
  0% { transform: scale(0.65); opacity: 0.7; }
  100% { transform: scale(1.15); opacity: 0; }
}

@keyframes effectUp {
  0% { transform: translateY(8rpx); opacity: 0; }
  20% { opacity: 1; }
  100% { transform: translateY(-18rpx); opacity: 0; }
}

@keyframes warningPulse {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-2rpx); }
}

/* 按设计稿收敛为清爽的 2.5D 农场主界面 */
.farm-page {
  background: #f9faf3;
}

.farm-topbar {
  padding: calc(var(--status-bar-height, 44px) + 20rpx) 30rpx 18rpx;
  background: #f9faf3;
  box-shadow: none;
}

.farm-tab {
  background: #ffffff;
  color: #999999;
  border: 2rpx solid #eef2ea;
  box-shadow: 0 6rpx 18rpx rgba(63, 104, 57, 0.04);
}

.farm-tab.active {
  background: #4CAF50;
  color: #ffffff;
  box-shadow: 0 8rpx 22rpx rgba(76, 175, 80, 0.2);
}

.farm-status-card {
  padding: 24rpx;
  border-radius: 24rpx;
  background: #ffffff;
  border: 0;
  box-shadow: 0 8rpx 28rpx rgba(63, 104, 57, 0.08);
}

.status-title {
  color: #333333;
}

.status-subtitle,
.field-subtitle,
.exp-hint,
.modal-subtitle {
  color: #999999;
}

.status-bag-btn {
  background: rgba(76, 175, 80, 0.12);
  color: #4CAF50;
  box-shadow: none;
}

.meta-pill,
.resource-card,
.exp-panel {
  background: #f6f8f1 !important;
}

.meta-value,
.resource-value,
.exp-title,
.exp-value,
.field-title,
.toolbar-title,
.modal-title,
.harvest-title {
  color: #333333;
}

.meta-label,
.resource-name,
.field-stat-label,
.summary-label,
.storage-summary-label {
  color: #999999;
}

.exp-fill,
.crop-progress-fill,
.toolbar-current,
.harvest-btn.ad,
.shop-balance {
  background: #4CAF50;
}

.scene-sky,
.scene-hills,
.scene-yard {
  display: none;
}

.farm-scene {
  padding: 24rpx 0 0;
  background: linear-gradient(180deg, #f9faf3 0%, #edf6e8 100%);
}

.field-board {
  margin: 0 24rpx;
  padding: 26rpx 18rpx 22rpx;
  border-radius: 24rpx;
  background: #ffffff;
  border: 0;
  box-shadow: 0 8rpx 28rpx rgba(63, 104, 57, 0.08);
}

.field-stat-item,
.summary-card,
.storage-summary-item {
  background: #f6f8f1;
}

.plot-row {
  gap: 10rpx;
  margin-bottom: 10rpx;
}

.plot-row.row-0,
.plot-row.row-1,
.plot-row.row-2,
.plot-row.row-4,
.plot-row.row-5 {
  transform: none;
}

.plot-cell {
  width: 154rpx;
  height: 118rpx;
  border-radius: 24rpx;
}

.plot-base {
  inset: 8rpx 6rpx 16rpx;
  border-radius: 24rpx;
  background: linear-gradient(145deg, #d5a061 0%, #b97839 54%, #8d572c 100%);
}

.plot-lock-mask {
  inset: 8rpx 6rpx 16rpx;
  border-radius: 24rpx;
  background: rgba(153, 153, 153, 0.74);
}

.plot-content {
  inset: 8rpx 6rpx 16rpx;
  border-radius: 24rpx;
}

.scene-entrances {
  margin: 24rpx;
  display: flex;
  gap: 16rpx;
}

.entrance-sign {
  flex: 1;
  margin: 0;
  min-height: 128rpx;
  border-radius: 18rpx;
  background: linear-gradient(180deg, #c59a5a 0%, #8a5c2e 100%);
}

.farm-summary {
  margin: 0 24rpx;
}

.farm-toolbar {
  position: fixed;
  left: 24rpx;
  right: 24rpx;
  bottom: calc(env(safe-area-inset-bottom) + 18rpx);
  border-radius: 24rpx;
  background: #ffffff;
  border: 0;
  box-shadow: 0 -8rpx 30rpx rgba(63, 104, 57, 0.12);
}

.tool-btn {
  min-height: 96rpx;
  border-radius: 18rpx;
}

.tool-btn.active {
  background: rgba(76, 175, 80, 0.12);
}

.tool-btn.active .tool-icon-wrap {
  background: #4CAF50;
  color: #ffffff;
}

.tool-btn.active .tool-label,
.toolbar-current {
  color: #4CAF50;
}

.tool-icon-wrap {
  background: #f6f8f1;
  color: #4CAF50;
}

.bottom-padding {
  height: 260rpx;
}

/* 游戏化伪 3D：主农场恢复天空、院落、透视土地，所有元素由 CSS 动画绘制 */
.farm-page {
  background: linear-gradient(180deg, #bfefff 0%, #e9f7d8 46%, #9ccd65 100%);
}

.farm-topbar {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.9) 0%, rgba(249, 250, 243, 0.68) 100%);
  backdrop-filter: blur(10rpx);
}

.scene-sky,
.scene-hills,
.scene-yard {
  display: block;
}

.farm-scene {
  padding: 0 0 28rpx;
  min-height: 1200rpx;
  background: transparent;
}

.scene-yard {
  height: 420rpx;
}

.field-board {
  margin-top: -46rpx;
  background: transparent;
  box-shadow: none;
  border: 0;
  padding: 0 18rpx 18rpx;
}

.field-board-head {
  margin: 0 6rpx 22rpx;
  padding: 22rpx 24rpx;
  border-radius: 24rpx;
  background: rgba(255, 255, 255, 0.88);
  box-shadow: 0 10rpx 26rpx rgba(63, 104, 57, 0.1);
}

.plot-rows {
  position: relative;
  padding: 46rpx 0 34rpx;
  border-radius: 38rpx;
  background:
    linear-gradient(135deg, rgba(255, 255, 255, 0.12) 0 25%, transparent 25% 50%, rgba(255, 255, 255, 0.08) 50% 75%, transparent 75%),
    linear-gradient(180deg, #78b64d 0%, #5e9e3b 100%);
  background-size: 52rpx 52rpx, 100% 100%;
  box-shadow: inset 0 16rpx 0 rgba(255, 255, 255, 0.14), 0 24rpx 38rpx rgba(41, 81, 24, 0.26);
  transform: perspective(980rpx) rotateX(50deg);
  transform-origin: center top;
}

.plot-row {
  gap: 0;
  margin-bottom: -4rpx;
  transform-style: preserve-3d;
}

.plot-row.row-0 { transform: translateX(-12rpx); }
.plot-row.row-1 { transform: translateX(8rpx); }
.plot-row.row-2 { transform: translateX(-8rpx); }
.plot-row.row-3 { transform: translateX(12rpx); }
.plot-row.row-4 { transform: translateX(-4rpx); }
.plot-row.row-5 { transform: translateX(10rpx); }

.plot-cell {
  width: 156rpx;
  height: 132rpx;
  overflow: visible;
  transform-style: preserve-3d;
}

.plot-cell:active {
  transform: translateZ(12rpx) scale(0.98);
}

.plot-shadow {
  left: 22rpx;
  right: 22rpx;
  bottom: 6rpx;
  height: 28rpx;
  background: rgba(33, 60, 17, 0.32);
}

.plot-base {
  inset: 10rpx 8rpx 22rpx;
  border-radius: 20rpx;
  background:
    repeating-linear-gradient(90deg, rgba(111, 62, 23, 0.22) 0 7rpx, rgba(255, 225, 169, 0.18) 7rpx 14rpx),
    linear-gradient(145deg, #d49b58 0%, #b87535 58%, #7d4b22 100%);
  transform: rotateZ(-45deg) skew(10deg, 10deg);
  box-shadow:
    inset 0 10rpx 0 rgba(255, 225, 174, 0.32),
    inset 0 -18rpx 0 rgba(88, 43, 18, 0.24),
    12rpx 18rpx 18rpx rgba(68, 51, 24, 0.24);
}

.plot-base::after {
  content: '';
  position: absolute;
  left: 10rpx;
  right: 10rpx;
  top: 50%;
  height: 8rpx;
  border-radius: 999rpx;
  background: rgba(255, 231, 191, 0.22);
  box-shadow: 0 -22rpx 0 rgba(255, 231, 191, 0.18), 0 22rpx 0 rgba(255, 231, 191, 0.16);
}

.plot-ridge {
  display: none;
}

.plot-content,
.plot-lock-mask {
  inset: 2rpx 0 10rpx;
  background: transparent;
  transform: rotateX(-50deg) translateY(-34rpx);
}

.plot-lock-mask {
  color: #ffffff;
  text-shadow: 0 2rpx 6rpx rgba(0, 0, 0, 0.28);
}

.plot-empty-ring {
  top: 30rpx;
  border-color: rgba(255, 246, 222, 0.92);
  animation: emptyPulse 1.7s ease-in-out infinite;
}

.plot-empty-title {
  color: #fff9e8;
  text-shadow: 0 2rpx 5rpx rgba(94, 51, 17, 0.42);
}

.plot-empty-desc {
  color: rgba(255, 249, 232, 0.82);
}

.crop-sprite {
  font-size: 66rpx;
  filter: drop-shadow(0 8rpx 5rpx rgba(41, 61, 22, 0.24));
  transform-origin: center bottom;
  animation: cropBreathe 1.8s ease-in-out infinite;
}

.crop-sprite.matured {
  animation: cropReady 0.9s ease-in-out infinite;
}

.crop-name,
.crop-timer {
  color: #ffffff;
  text-shadow: 0 2rpx 6rpx rgba(58, 43, 17, 0.55);
}

.crop-progress-track {
  bottom: 8rpx;
  width: 92rpx;
  height: 10rpx;
  background: rgba(255, 255, 255, 0.58);
}

.scene-entrances {
  position: relative;
  z-index: 4;
  margin-top: -8rpx;
}

.entrance-sign {
  transform: perspective(420rpx) rotateX(18deg);
  box-shadow: inset 0 8rpx 0 rgba(255, 241, 214, 0.3), 0 14rpx 18rpx rgba(91, 57, 26, 0.22);
}

.farm-toolbar {
  z-index: 30;
}

@keyframes emptyPulse {
  0%, 100% { transform: scale(0.92); opacity: 0.72; }
  50% { transform: scale(1.08); opacity: 1; }
}

@keyframes cropBreathe {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-8rpx) scale(1.04); }
}

@keyframes cropReady {
  0%, 100% { transform: translateY(0) rotate(-2deg) scale(1.04); }
  50% { transform: translateY(-12rpx) rotate(2deg) scale(1.12); }
}
</style>
