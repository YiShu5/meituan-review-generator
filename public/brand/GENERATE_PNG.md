# 生成 PNG 文件说明

## 方法 1: 使用在线工具（推荐）

1. 访问 https://convertio.co/svg-png/ 或 https://cloudconvert.com/svg-to-png
2. 上传 `logo_starry.svg`
3. 设置尺寸：
   - `logo_starry.png`: 1024x1024
   - `logo_starry_small.png`: 128x128
4. 下载并保存到 `/public/brand/` 目录

## 方法 2: 使用 Inkscape（命令行）

```bash
# 安装 Inkscape 后
inkscape logo_starry.svg --export-filename=logo_starry.png --export-width=1024 --export-height=1024
inkscape logo_starry.svg --export-filename=logo_starry_small.png --export-width=128 --export-height=128
```

## 方法 3: 使用 Node.js + sharp

```bash
# 安装依赖
npm install sharp

# 运行转换脚本
node scripts/convert-logo.js
```

## 方法 4: 使用 ImageMagick

```bash
# 安装 ImageMagick 后
magick convert -background none logo_starry.svg -resize 1024x1024 logo_starry.png
magick convert -background none logo_starry.svg -resize 128x128 logo_starry_small.png
```

## 方法 5: 使用浏览器开发者工具

1. 在浏览器中打开 `preview.html`
2. 右键点击 Logo 图片 → "检查元素"
3. 复制 SVG 代码
4. 使用在线 SVG 转 PNG 工具转换

## 注意事项

- 确保 PNG 文件有透明背景
- 文件应保存在 `/public/brand/` 目录
- 导航栏已配置为使用 `logo_starry_small.png`


