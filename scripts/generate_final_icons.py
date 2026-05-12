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
        raw_data += b'\x00'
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

def set_pixel(pixels, x, y, r, g, b, a=255):
    if 0 <= x < 48 and 0 <= y < 48:
        idx = (y * 48 + x) * 4
        pixels[idx] = r
        pixels[idx + 1] = g
        pixels[idx + 2] = b
        pixels[idx + 3] = a

def draw_circle(pixels, cx, cy, radius, r, g, b, a=255):
    for y in range(48):
        for x in range(48):
            if (x - cx)**2 + (y - cy)**2 <= radius**2:
                set_pixel(pixels, x, y, r, g, b, a)

def draw_rect(pixels, x1, y1, x2, y2, r, g, b, a=255):
    for y in range(y1, y2 + 1):
        for x in range(x1, x2 + 1):
            set_pixel(pixels, x, y, r, g, b, a)

def create_home_icon(color):
    r, g, b = color
    pixels = [255, 255, 255, 0] * (48 * 48)
    
    # 房屋主体
    draw_rect(pixels, 10, 20, 38, 42, r, g, b, 255)
    
    # 屋顶
    for y in range(6, 22):
        offset = 21 - y
        draw_rect(pixels, 10 + offset, y, 38 - offset, y, r, g, b, 255)
    
    # 门
    draw_rect(pixels, 18, 28, 30, 42, 255, 255, 255, 0)
    
    return pixels

def create_agriculture_icon(color):
    r, g, b = color
    pixels = [255, 255, 255, 0] * (48 * 48)
    
    # 两片叶子
    draw_circle(pixels, 18, 16, 8, r, g, b, 255)
    draw_circle(pixels, 30, 16, 8, r, g, b, 255)
    
    # 茎
    draw_rect(pixels, 22, 14, 26, 44, r, g, b, 255)
    
    return pixels

def create_wallet_icon(color):
    r, g, b = color
    pixels = [255, 255, 255, 0] * (48 * 48)
    
    # 钱包主体
    draw_rect(pixels, 8, 16, 40, 42, r, g, b, 255)
    
    # 圆角
    for i in range(4):
        draw_circle(pixels, 12, 20, 4 - i, r, g, b, 255)
        draw_circle(pixels, 36, 20, 4 - i, r, g, b, 255)
        draw_circle(pixels, 12, 38, 4 - i, r, g, b, 255)
        draw_circle(pixels, 36, 38, 4 - i, r, g, b, 255)
    
    # 翻盖
    draw_rect(pixels, 8, 10, 40, 18, r, g, b, 255)
    
    return pixels

def create_assignment_icon(color):
    r, g, b = color
    pixels = [255, 255, 255, 0] * (48 * 48)
    
    # 纸张
    draw_rect(pixels, 10, 6, 38, 46, r, g, b, 255)
    
    # 圆角
    for i in range(2):
        draw_circle(pixels, 12, 8, 2 - i, r, g, b, 255)
        draw_circle(pixels, 36, 8, 2 - i, r, g, b, 255)
        draw_circle(pixels, 12, 44, 2 - i, r, g, b, 255)
        draw_circle(pixels, 36, 44, 2 - i, r, g, b, 255)
    
    return pixels

def create_person_icon(color):
    r, g, b = color
    pixels = [255, 255, 255, 0] * (48 * 48)
    
    # 头
    draw_circle(pixels, 24, 12, 7, r, g, b, 255)
    
    # 身体
    draw_circle(pixels, 24, 32, 10, r, g, b, 255)
    
    return pixels

def main():
    tabs_dir = os.path.join(os.path.dirname(__file__), '../static/tabs')
    os.makedirs(tabs_dir, exist_ok=True)
    
    icons = [
        ('home.png', create_home_icon, (66, 73, 63)),
        ('home-active.png', create_home_icon, (63, 104, 57)),
        ('farm.png', create_agriculture_icon, (66, 73, 63)),
        ('farm-active.png', create_agriculture_icon, (63, 104, 57)),
        ('task.png', create_assignment_icon, (66, 73, 63)),
        ('task-active.png', create_assignment_icon, (63, 104, 57)),
        ('asset.png', create_wallet_icon, (66, 73, 63)),
        ('asset-active.png', create_wallet_icon, (63, 104, 57)),
        ('mine.png', create_person_icon, (66, 73, 63)),
        ('mine-active.png', create_person_icon, (63, 104, 57))
    ]
    
    for name, create_func, color in icons:
        pixel_data = create_func(color)
        png_data = create_png(48, 48, pixel_data)
        with open(os.path.join(tabs_dir, name), 'wb') as f:
            f.write(png_data)
        print(f'Created: {name}')
    
    print('\nAll icons created successfully!')

if __name__ == '__main__':
    main()