const fs = require('fs');
const path = require('path');

const tabsDir = path.join(__dirname, '../static/tabs');

// 创建简单的纯色PNG图标（48x48）
const createIcon = (r, g, b) => {
  // PNG文件头
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  
  // IHDR chunk
  const width = 48;
  const height = 48;
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8;  // bit depth
  ihdrData[9] = 2;  // color type (RGB)
  ihdrData[10] = 0; // compression
  ihdrData[11] = 0; // filter
  ihdrData[12] = 0; // interlace
  
  const ihdrChunk = createChunk('IHDR', ihdrData);
  
  // IDAT chunk - 简单的压缩数据
  const rawData = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) {
    rawData[y * (width * 3 + 1)] = 0; // filter byte
    for (let x = 0; x < width; x++) {
      const offset = y * (width * 3 + 1) + 1 + x * 3;
      rawData[offset] = r;
      rawData[offset + 1] = g;
      rawData[offset + 2] = b;
    }
  }
  
  // 简单的zlib压缩（简化版本）
  const zlib = require('zlib');
  const compressedData = zlib.deflateSync(rawData);
  const idatChunk = createChunk('IDAT', compressedData);
  
  // IEND chunk
  const iendChunk = createChunk('IEND', Buffer.alloc(0));
  
  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
};

const createChunk = (type, data) => {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  
  const typeBuffer = Buffer.from(type);
  const crcData = Buffer.concat([typeBuffer, data]);
  const crc = crc32(crcData);
  
  const crcBuffer = Buffer.alloc(4);
  crcBuffer.writeUInt32BE(crc >>> 0, 0);
  
  return Buffer.concat([length, typeBuffer, data, crcBuffer]);
};

const crc32 = (buf) => {
  let crc = -1;
  for (let i = 0; i < buf.length; i++) {
    crc = crc32Table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return crc ^ -1;
};

// CRC32表
const crc32Table = [];
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let j = 0; j < 8; j++) {
    c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
  }
  crc32Table[i] = c;
}

// 图标配置
const icons = [
  { name: 'home.png', color: [66, 73, 63] },          // 灰色
  { name: 'home-active.png', color: [63, 104, 57] },   // 绿色
  { name: 'farm.png', color: [66, 73, 63] },
  { name: 'farm-active.png', color: [63, 104, 57] },
  { name: 'task.png', color: [66, 73, 63] },
  { name: 'task-active.png', color: [63, 104, 57] },
  { name: 'asset.png', color: [66, 73, 63] },
  { name: 'asset-active.png', color: [63, 104, 57] },
  { name: 'mine.png', color: [66, 73, 63] },
  { name: 'mine-active.png', color: [63, 104, 57] }
];

// 确保目录存在
if (!fs.existsSync(tabsDir)) {
  fs.mkdirSync(tabsDir, { recursive: true });
}

// 创建图标
icons.forEach(icon => {
  const filePath = path.join(tabsDir, icon.name);
  const pngBuffer = createIcon(icon.color[0], icon.color[1], icon.color[2]);
  fs.writeFileSync(filePath, pngBuffer);
  console.log(`Created: ${filePath}`);
});

console.log('\nAll icons created successfully!');