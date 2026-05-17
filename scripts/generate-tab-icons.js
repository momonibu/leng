/**
 * 生成 Tab Bar 图标 PNG 文件
 * 纯 Node.js 实现，无外部依赖
 */
const zlib = require('zlib')
const fs = require('fs')
const path = require('path')

const SIZE = 81
const TABS_DIR = path.join(__dirname, '..', 'static', 'tabs')

// PNG 文件写入
function writePNG(filepath, pixels) {
  // 创建带滤波的原始数据 (filter byte 0 = None 滤波)
  const rawData = Buffer.alloc(SIZE * (1 + SIZE * 4))
  for (let y = 0; y < SIZE; y++) {
    rawData[y * (1 + SIZE * 4)] = 0 // filter: None
    for (let x = 0; x < SIZE; x++) {
      const idx = (y * SIZE + x) * 4
      const offset = y * (1 + SIZE * 4) + 1 + x * 4
      rawData[offset] = pixels[idx]     // R
      rawData[offset + 1] = pixels[idx + 1] // G
      rawData[offset + 2] = pixels[idx + 2] // B
      rawData[offset + 3] = pixels[idx + 3] // A
    }
  }

  const deflated = zlib.deflateSync(rawData)

  // 构建 PNG
  function crc32(buf) {
    let c
    const table = []
    for (let n = 0; n < 256; n++) {
      c = n
      for (let k = 0; k < 8; k++) {
        c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1)
      }
      table[n] = c
    }
    c = 0xFFFFFFFF
    for (let i = 0; i < buf.length; i++) {
      c = table[(c ^ buf[i]) & 0xFF] ^ (c >>> 8)
    }
    return (c ^ 0xFFFFFFFF) >>> 0
  }

  function chunk(type, data) {
    const len = Buffer.alloc(4)
    len.writeUInt32BE(data.length, 0)
    const typeB = Buffer.from(type, 'ascii')
    const crcInput = Buffer.concat([typeB, data])
    const crcVal = Buffer.alloc(4)
    crcVal.writeUInt32BE(crc32(crcInput), 0)
    return Buffer.concat([len, typeB, data, crcVal])
  }

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])

  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(SIZE, 0)  // width
  ihdr.writeUInt32BE(SIZE, 4)  // height
  ihdr[8] = 8                   // bit depth
  ihdr[9] = 6                   // color type: RGBA
  ihdr[10] = 0                  // compression
  ihdr[11] = 0                  // filter
  ihdr[12] = 0                  // interlace

  const buf = Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflated),
    chunk('IEND', Buffer.alloc(0))
  ])

  fs.writeFileSync(filepath, buf)
  console.log(`生成: ${filepath}`)
}

// 创建空白 RGBA 像素数组
function createCanvas() {
  return Buffer.alloc(SIZE * SIZE * 4, 0)
}

// 设置像素
function setPixel(pixels, x, y, r, g, b, a = 255) {
  if (x < 0 || x >= SIZE || y < 0 || y >= SIZE) return
  const idx = (Math.round(y) * SIZE + Math.round(x)) * 4
  pixels[idx] = r
  pixels[idx + 1] = g
  pixels[idx + 2] = b
  pixels[idx + 3] = a
}

// 绘制实心圆
function fillCircle(pixels, cx, cy, radius, r, g, b, a = 255) {
  for (let y = Math.max(0, Math.ceil(cy - radius)); y <= Math.min(SIZE - 1, Math.floor(cy + radius)); y++) {
    for (let x = Math.max(0, Math.ceil(cx - radius)); x <= Math.min(SIZE - 1, Math.floor(cx + radius)); x++) {
      if ((x - cx) ** 2 + (y - cy) ** 2 <= radius ** 2) {
        setPixel(pixels, x, y, r, g, b, a)
      }
    }
  }
}

// 绘制实心矩形
function fillRect(pixels, x1, y1, x2, y2, r, g, b, a = 255) {
  for (let y = Math.max(0, Math.ceil(y1)); y <= Math.min(SIZE - 1, Math.floor(y2)); y++) {
    for (let x = Math.max(0, Math.ceil(x1)); x <= Math.min(SIZE - 1, Math.floor(x2)); x++) {
      setPixel(pixels, x, y, r, g, b, a)
    }
  }
}

// 绘制圆角矩形
function fillRoundRect(pixels, x1, y1, x2, y2, radius, r, g, b, a = 255) {
  for (let y = Math.max(0, Math.ceil(y1)); y <= Math.min(SIZE - 1, Math.floor(y2)); y++) {
    for (let x = Math.max(0, Math.ceil(x1)); x <= Math.min(SIZE - 1, Math.floor(x2)); x++) {
      let inside = true
      if (x < x1 + radius && y < y1 + radius && (x - x1 - radius) ** 2 + (y - y1 - radius) ** 2 > radius ** 2) inside = false
      if (x > x2 - radius && y < y1 + radius && (x - x2 + radius) ** 2 + (y - y1 - radius) ** 2 > radius ** 2) inside = false
      if (x < x1 + radius && y > y2 - radius && (x - x1 - radius) ** 2 + (y - y2 + radius) ** 2 > radius ** 2) inside = false
      if (x > x2 - radius && y > y2 - radius && (x - x2 + radius) ** 2 + (y - y2 + radius) ** 2 > radius ** 2) inside = false
      if (inside) setPixel(pixels, x, y, r, g, b, a)
    }
  }
}

// 绘制直线
function drawLine(pixels, x1, y1, x2, y2, width, r, g, b, a = 255) {
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.sqrt(dx * dx + dy * dy)
  for (let t = 0; t <= len; t += 0.5) {
    const cx = x1 + (dx / len) * t
    const cy = y1 + (dy / len) * t
    fillCircle(pixels, cx, cy, width / 2, r, g, b, a)
  }
}

// ============ 图标绘制函数 ============

// 首页 - 房子
function drawHome(color) {
  const pixels = createCanvas()
  const r = parseInt(color.slice(1, 3), 16)
  const g = parseInt(color.slice(3, 5), 16)
  const b = parseInt(color.slice(5, 7), 16)

  // 屋顶 - 三角形
  drawLine(pixels, 40, 12, 20, 30, 4, r, g, b)
  drawLine(pixels, 40, 12, 60, 30, 4, r, g, b)
  fillCircle(pixels, 40, 12, 2, r, g, b)

  // 填充屋顶
  for (let y = 15; y <= 30; y++) {
    const leftX = 20 + ((y - 12) / 18) * 20
    const rightX = 60 - ((y - 12) / 18) * 20
    fillRect(pixels, leftX, y, rightX, y, r, g, b)
  }

  // 墙
  fillRect(pixels, 22, 30, 58, 68, r, g, b)
  // 门
  fillRect(pixels, 33, 46, 47, 68, 249, 250, 243, 255)
  // 窗户
  fillRect(pixels, 50, 36, 54, 44, 249, 250, 243, 255)

  return pixels
}

// 农场 - 叶子
function drawFarm(color) {
  const pixels = createCanvas()
  const r = parseInt(color.slice(1, 3), 16)
  const g = parseInt(color.slice(3, 5), 16)
  const b = parseInt(color.slice(5, 7), 16)

  // 茎
  drawLine(pixels, 35, 68, 30, 30, 3.5, r, g, b)

  // 左叶
  fillCircle(pixels, 20, 24, 14, r, g, b)
  // 右叶 1
  fillCircle(pixels, 42, 24, 12, r, g, b)
  // 右叶 2 顶部
  fillCircle(pixels, 32, 14, 10, r, g, b)
  // 底部叶
  fillCircle(pixels, 38, 38, 7, r, g, b)

  return pixels
}

// 任务 - 勾选框
function drawTask(color) {
  const pixels = createCanvas()
  const r = parseInt(color.slice(1, 3), 16)
  const g = parseInt(color.slice(3, 5), 16)
  const b = parseInt(color.slice(5, 7), 16)

  // 圆角外框
  fillRoundRect(pixels, 18, 18, 63, 63, 8, r, g, b)
  // 内部镂空
  fillRoundRect(pixels, 22, 22, 59, 59, 6, 249, 250, 243, 255)
  // 勾号
  drawLine(pixels, 28, 42, 36, 52, 4, r, g, b)
  drawLine(pixels, 36, 52, 54, 30, 4, 63, 104, 57, 255)

  return pixels
}

// 资产 - 钻石
function drawAsset(color) {
  const pixels = createCanvas()
  const r = parseInt(color.slice(1, 3), 16)
  const g = parseInt(color.slice(3, 5), 16)
  const b = parseInt(color.slice(5, 7), 16)

  // 钻石形状
  drawLine(pixels, 40, 8, 64, 36, 2, r, g, b)
  drawLine(pixels, 40, 8, 16, 36, 2, r, g, b)
  drawLine(pixels, 16, 36, 40, 72, 2, r, g, b)
  drawLine(pixels, 64, 36, 40, 72, 2, r, g, b)

  // 填充钻石
  for (let y = 10; y <= 70; y++) {
    const t = (y - 10) / 62
    let leftX, rightX
    if (y <= 36) {
      leftX = 40 - (40 - 16) * t * (62 / 26)
      rightX = 40 + (64 - 40) * t * (62 / 26)
    } else {
      const t2 = (y - 36) / 36
      leftX = 16 + (40 - 16) * t2
      rightX = 64 - (64 - 40) * t2
    }
    fillRect(pixels, leftX, y, rightX, y, r, g, b)
  }

  // 高光
  fillCircle(pixels, 35, 24, 5, 255, 255, 255, 100)

  return pixels
}

// 我的 - 人物
function drawMine(color) {
  const pixels = createCanvas()
  const r = parseInt(color.slice(1, 3), 16)
  const g = parseInt(color.slice(3, 5), 16)
  const b = parseInt(color.slice(5, 7), 16)

  // 头
  fillCircle(pixels, 40, 22, 15, r, g, b)
  // 身体
  fillRoundRect(pixels, 22, 40, 58, 72, 10, r, g, b)
  // 内部镂空做设计感
  fillCircle(pixels, 40, 28, 5, 249, 250, 243, 255)

  return pixels
}

// ============ 生成 ============

const icons = [
  { name: 'home', draw: drawHome },
  { name: 'farm', draw: drawFarm },
  { name: 'task', draw: drawTask },
  { name: 'asset', draw: drawAsset },
  { name: 'mine', draw: drawMine },
]

// 确保目录存在
if (!fs.existsSync(TABS_DIR)) {
  fs.mkdirSync(TABS_DIR, { recursive: true })
}

for (const icon of icons) {
  // 默认（灰色）
  writePNG(path.join(TABS_DIR, `${icon.name}.png`), icon.draw('#999999'))
  // 激活（绿色）
  writePNG(path.join(TABS_DIR, `${icon.name}-active.png`), icon.draw('#3f6839'))
}

console.log('所有 Tab 图标生成完成！')
