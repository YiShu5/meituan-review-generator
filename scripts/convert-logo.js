// Logo 转换脚本 - 将 SVG 转换为 PNG
// 需要安装: npm install sharp

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const svgPath = path.join(__dirname, '../public/brand/logo_starry.svg');
const outputDir = path.join(__dirname, '../public/brand');

// 确保输出目录存在
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

async function convertLogo() {
  try {
    const svgBuffer = fs.readFileSync(svgPath);
    
    // 生成 1024x1024 PNG
    await sharp(svgBuffer)
      .resize(1024, 1024)
      .png()
      .toFile(path.join(outputDir, 'logo_starry.png'));
    
    console.log('✅ 已生成 logo_starry.png (1024x1024)');
    
    // 生成 128x128 PNG（导航栏用）
    await sharp(svgBuffer)
      .resize(128, 128)
      .png()
      .toFile(path.join(outputDir, 'logo_starry_small.png'));
    
    console.log('✅ 已生成 logo_starry_small.png (128x128)');
    
    console.log('\n🎨 Logo 转换完成！');
  } catch (error) {
    console.error('❌ 转换失败:', error.message);
    console.log('\n💡 提示: 请先安装 sharp: npm install sharp');
  }
}

convertLogo();


