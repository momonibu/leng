#!/usr/bin/env python3
import os
import zlib

def crc32(data):
    crc = 0xffffffff
    for byte in data:
        crc ^= byte
        for _ in range(8):
            crc = (crc >> 1) ^ 0xedb88320 if crc & 1 else crc >> 1
    return (crc ^ 0xffffffff) & 0xffffffff

def create_chunk(chunk_type, chunk_data):
    length = len(chunk_data).to_bytes(4, 'big')
    chunk_type_bytes = chunk_type.encode('ascii')
    crc_data = chunk_type_bytes + chunk_data
    crc = crc32(crc_data).to_bytes(4, 'big')
    return length + chunk_type_bytes + chunk_data + crc

def create_png(width, height, pixel_data):
    signature = b'\x89PNG\r\n\x1a\n'
    
    ihdr_data = width.to_bytes(4, 'big') + height.to_bytes(4, 'big') + b'\x08\x06\x00\x00\x00'
    ihdr_chunk = create_chunk('IHDR', ihdr_data)
    
    raw_data = b''
    for y in range(height):
        raw_data += b'\x00'  # filter byte
        for x in range(width):
            idx = (y * width + x) * 4
            raw_data += bytes([
                pixel_data[idx],
                pixel_data[idx + 1],
                pixel_data[idx + 2],
                pixel_data[idx + 3]
            ])
    
    compressed_data = zlib.compress(raw_data)
    idat_chunk = create_chunk('IDAT', compressed_data)
    
    iend_chunk = create_chunk('IEND', b'')
    
    return signature + ihdr_chunk + idat_chunk + iend_chunk

def draw_home_icon(r, g, b):
    width, height = 48, 48
    pixels = [255, 255, 255, 0] * (width * height)
    
    for y in range(height):
        for x in range(width):
            idx = (y * width + x) * 4
            # 简单的房屋图标
            cx, cy = 24, 24
            # 屋顶
            if abs(x - cx) + abs(y - 16) <= 14 and y <= 20:
                pixels[idx] = r
                pixels[idx + 1] = g
                pixels[idx + 2] = b
                pixels[idx + 3] = 255
            # 房屋主体
            elif 12 <= x <= 36 and 20 <= y <= 40:
                pixels[idx] = r
                pixels[idx + 1] = g
                pixels[idx + 2] = b
                pixels[idx + 3] = 255
            # 门
            elif 18 <= x <= 30 and 28 <= y <= 40:
                pixels[idx] = 255
                pixels[idx + 1] = 255
                pixels[idx + 2] = 255
                pixels[idx + 3] = 0
    
    return pixels

def draw_agriculture_icon(r, g, b):
    width, height = 48, 48
    pixels = [255, 255, 255, 0] * (width * height)
    
    for y in range(height):
        for x in range(width):
            idx = (y * width + x) * 4
            # 简单的农业图标（叶子+工具）
            cx, cy = 24, 24
            # 叶子形状
            if (x - 18)**2 + (y - 18)**2 <= 64 and y <= 24:
                pixels[idx] = r
                pixels[idx + 1] = g
                pixels[idx + 2] = b
                pixels[idx + 3] = 255
            # 茎
            elif 22 <= x <= 26 and 20 <= y <= 40:
                pixels[idx] = r
                pixels[idx + 1] = g
                pixels[idx + 2] = b
                pixels[idx + 3] = 255
    
    return pixels

def draw_wallet_icon(r, g, b):
    width, height = 48, 48
    pixels = [255, 255, 255, 0] * (width * height)
    
    for y in range(height):
        for x in range(width):
            idx = (y * width + x) * 4
            # 钱包形状
            if 10 <= x <= 38 and 16 <= y <= 40:
                pixels[idx] = r
                pixels[idx + 1] = g
                pixels[idx + 2] = b
                pixels[idx + 3] = 255
            # 钱包翻盖
            elif 10 <= x <= 38 and 10 <= y <= 18 and (x <= 20 or x >= 28):
                pixels[idx] = r
                pixels[idx + 1] = g
                pixels[idx + 2] = b
                pixels[idx + 3] = 255
    
    return pixels

def draw_assignment_icon(r, g, b):
    width, height = 48, 48
    pixels = [255, 255, 255, 0] * (width * height)
    
    for y in range(height):
        for x in range(width):
            idx = (y * width + x) * 4
            # 纸张形状
            if 12 <= x <= 36 and 8 <= y <= 44:
                pixels[idx] = r
                pixels[idx + 1] = g
                pixels[idx + 2] = b
                pixels[idx + 3] = 255
            # 勾选标记
            elif 18 <= x <= 22 and 20 <= y <= 24:
                pixels[idx] = r
                pixels[idx + 1] = g
                pixels[idx + 2] = b
                pixels[idx + 3] = 255
            elif 20 <= x <= 32 and 22 <= y <= 34:
                pixels[idx] = r
                pixels[idx + 1] = g
                pixels[idx + 2] = b
                pixels[idx + 3] = 255
    
    return pixels

def draw_person_icon(r, g, b):
    width, height = 48, 48
    pixels = [255, 255, 255, 0] * (width * height)
    
    for y in range(height):
        for x in range(width):
            idx = (y * width + x) * 4
            cx, cy = 24, 24
            # 头
            if (x - cx)**2 + (y - 12)**2 <= 36:
                pixels[idx] = r
                pixels[idx + 1] = g
                pixels[idx + 2] = b
                pixels[idx + 3] = 255
            # 身体
            elif (x - cx)**2 + (y - 32)**2 <= 100 and y >= 20:
                pixels[idx] = r
                pixels[idx + 1] = g
                pixels[idx + 2] = b
                pixels[idx + 3] = 255
    
    return pixels

def main():
    tabs_dir = os.path.join(os.path.dirname(__file__), '../static/tabs')
    os.makedirs(tabs_dir, exist_ok=True)
    
    icons = [
        ('home.png', draw_home_icon, 66, 73, 63),
        ('home-active.png', draw_home_icon, 63, 104, 57),
        ('farm.png', draw_agriculture_icon, 66, 73, 63),
        ('farm-active.png', draw_agriculture_icon, 63, 104, 57),
        ('task.png', draw_assignment_icon, 66, 73, 63),
        ('task-active.png', draw_assignment_icon, 63, 104, 57),
        ('asset.png', draw_wallet_icon, 66, 73, 63),
        ('asset-active.png', draw_wallet_icon, 63, 104, 57),
        ('mine.png', draw_person_icon, 66, 73, 63),
        ('mine-active.png', draw_person_icon, 63, 104, 57)
    ]
    
    for name, draw_func, r, g, b in icons:
        pixel_data = draw_func(r, g, b)
        png_data = create_png(48, 48, pixel_data)
        with open(os.path.join(tabs_dir, name), 'wb') as f:
            f.write(png_data)
        print(f'Created: {name}')
    
    print('\nAll icons created successfully!')

if __name__ == '__main__':
    main()