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

def create_png(width, height, r, g, b):
    signature = b'\x89PNG\r\n\x1a\n'
    
    ihdr_data = width.to_bytes(4, 'big') + height.to_bytes(4, 'big') + b'\x08\x02\x00\x00\x00'
    ihdr_chunk = create_chunk('IHDR', ihdr_data)
    
    raw_data = b''
    for y in range(height):
        raw_data += b'\x00'  # filter byte
        for x in range(width):
            raw_data += bytes([r, g, b])
    
    compressed_data = zlib.compress(raw_data)
    idat_chunk = create_chunk('IDAT', compressed_data)
    
    iend_chunk = create_chunk('IEND', b'')
    
    return signature + ihdr_chunk + idat_chunk + iend_chunk

def main():
    tabs_dir = os.path.join(os.path.dirname(__file__), '../static/tabs')
    os.makedirs(tabs_dir, exist_ok=True)
    
    icons = [
        ('home.png', 66, 73, 63),
        ('home-active.png', 63, 104, 57),
        ('farm.png', 66, 73, 63),
        ('farm-active.png', 63, 104, 57),
        ('task.png', 66, 73, 63),
        ('task-active.png', 63, 104, 57),
        ('asset.png', 66, 73, 63),
        ('asset-active.png', 63, 104, 57),
        ('mine.png', 66, 73, 63),
        ('mine-active.png', 63, 104, 57)
    ]
    
    for name, r, g, b in icons:
        png_data = create_png(48, 48, r, g, b)
        with open(os.path.join(tabs_dir, name), 'wb') as f:
            f.write(png_data)
        print(f'Created: {name}')
    
    print('\nAll icons created successfully!')

if __name__ == '__main__':
    main()