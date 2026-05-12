#!/usr/bin/env python3
import os
from PIL import Image, ImageDraw, ImageFont

def create_home_icon(color):
    img = Image.new('RGBA', (48, 48), (255, 255, 255, 0))
    draw = ImageDraw.Draw(img)
    
    # 绘制房屋
    points = [(24, 6), (6, 22), (6, 42), (42, 42), (42, 22)]
    draw.polygon(points, fill=color)
    
    # 绘制屋顶
    draw.line([(6, 22), (24, 6), (42, 22)], fill=color, width=2)
    
    # 绘制门
    draw.rectangle([(18, 28), (30, 42)], fill=(255, 255, 255, 0))
    
    return img

def create_agriculture_icon(color):
    img = Image.new('RGBA', (48, 48), (255, 255, 255, 0))
    draw = ImageDraw.Draw(img)
    
    # 绘制叶子
    draw.ellipse([(10, 8), (26, 24)], fill=color)
    draw.ellipse([(22, 8), (38, 24)], fill=color)
    
    # 绘制茎
    draw.rectangle([(22, 22), (26, 44)], fill=color)
    
    return img

def create_wallet_icon(color):
    img = Image.new('RGBA', (48, 48), (255, 255, 255, 0))
    draw = ImageDraw.Draw(img)
    
    # 绘制钱包主体
    draw.rounded_rectangle([(8, 14), (40, 42)], radius=4, fill=color)
    
    # 绘制钱包翻盖
    draw.rounded_rectangle([(8, 8), (40, 18)], radius=2, fill=color)
    
    return img

def create_assignment_icon(color):
    img = Image.new('RGBA', (48, 48), (255, 255, 255, 0))
    draw = ImageDraw.Draw(img)
    
    # 绘制纸张
    draw.rounded_rectangle([(10, 6), (38, 46)], radius=2, fill=color)
    
    # 绘制对勾
    draw.line([(16, 24), (22, 30), (34, 18)], fill=(255, 255, 255, 0), width=3)
    
    return img

def create_person_icon(color):
    img = Image.new('RGBA', (48, 48), (255, 255, 255, 0))
    draw = ImageDraw.Draw(img)
    
    # 绘制头
    draw.ellipse([(16, 6), (32, 22)], fill=color)
    
    # 绘制身体
    draw.ellipse([(12, 20), (36, 44)], fill=color)
    
    return img

def main():
    tabs_dir = os.path.join(os.path.dirname(__file__), '../static/tabs')
    os.makedirs(tabs_dir, exist_ok=True)
    
    icons = [
        ('home.png', create_home_icon, (66, 73, 63, 255)),
        ('home-active.png', create_home_icon, (63, 104, 57, 255)),
        ('farm.png', create_agriculture_icon, (66, 73, 63, 255)),
        ('farm-active.png', create_agriculture_icon, (63, 104, 57, 255)),
        ('task.png', create_assignment_icon, (66, 73, 63, 255)),
        ('task-active.png', create_assignment_icon, (63, 104, 57, 255)),
        ('asset.png', create_wallet_icon, (66, 73, 63, 255)),
        ('asset-active.png', create_wallet_icon, (63, 104, 57, 255)),
        ('mine.png', create_person_icon, (66, 73, 63, 255)),
        ('mine-active.png', create_person_icon, (63, 104, 57, 255))
    ]
    
    for name, create_func, color in icons:
        img = create_func(color)
        img.save(os.path.join(tabs_dir, name))
        print(f'Created: {name}')
    
    print('\nAll icons created successfully!')

if __name__ == '__main__':
    main()