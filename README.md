# 运营宝 YISU OPS Studio

一个基于 AI 的智能运营文案生成系统，帮助用户快速生成高质量的店铺运营内容。

## 功能特性

- 🤖 **AI 智能生成**：基于 DeepSeek API 的强大 AI 模型，生成自然流畅的运营内容
- 🎨 **多种运营风格**：支持专业型、简洁型、详细型、人情温度型等多种运营风格
- 📦 **商品分类**：覆盖餐饮、购物、旅游、服务等多个商品类别
- 💫 **现代化 UI**：采用企业级设计风格，提供流畅的用户体验
- 📱 **响应式设计**：完美适配桌面端和移动端
- 📊 **数据报表**：支持接通率报表查看和数据导入
- 🔔 **通知管理**：内置通知公告系统

## 技术栈

- **框架**：Next.js 16 (App Router)
- **UI 库**：React 19
- **样式**：Tailwind CSS 4
- **语言**：TypeScript
- **AI 服务**：DeepSeek API

## 快速开始

### 环境要求

- Node.js 18+ 
- npm / yarn / pnpm

### 安装依赖

```bash
npm install
# 或
yarn install
# 或
pnpm install
```

### 配置环境变量

复制 `env-template.txt` 为 `.env.local`，并填入你的 DeepSeek API Key：

```bash
cp env-template.txt .env.local
```

编辑 `.env.local` 文件：

```
DEEPSEEK_API_KEY=your_api_key_here
DEEPSEEK_API_URL=https://api.deepseek.com
CALL_REPORT_ADMIN_TOKEN=your_upload_secret
```

- `DEEPSEEK_API_KEY`：DeepSeek API 密钥，用于 AI 内容生成
- `DEEPSEEK_API_URL`：DeepSeek API 服务地址（默认：https://api.deepseek.com）
- `CALL_REPORT_ADMIN_TOKEN`：仅掌握密钥的人可以导入 Excel，其他用户仅能查看接通率报表

### 启动开发服务器

```bash
npm run dev
# 或
yarn dev
# 或
pnpm dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看应用。

## 项目结构

```
meituan-review-generator/
├── src/
│   ├── app/              # Next.js App Router 页面
│   │   ├── generate/     # 运营内容生成页面
│   │   ├── demo/         # 演示页面
│   │   ├── admin/        # 管理后台
│   │   ├── call-alert/   # 接通率报表
│   │   ├── notice/       # 通知公告
│   │   └── api/          # API 路由
│   ├── components/       # React 组件
│   │   ├── AppHeader.tsx # 导航栏组件
│   │   └── ui/           # UI 组件库
│   ├── lib/              # 工具库
│   ├── providers/        # Context Providers
│   └── store/            # 状态管理
├── public/               # 静态资源
├── scripts/              # 构建脚本
└── package.json          # 项目配置
```

## 使用说明

1. **选择商品类别**：从餐饮、购物、旅游、服务等类别中选择
2. **选择运营风格**：根据需求选择适合的运营风格
3. **输入商品名称**：输入要生成内容的商品名称（可选）
4. **生成内容**：点击"生成内容"按钮，AI 将为您生成高质量的运营内容
5. **复制/保存**：生成后可以复制、重新生成或保存运营内容

## 部署

### EdgeOne 部署

本项目已配置好 EdgeOne 部署，可以直接在 EdgeOne 平台部署：

1. 在 EdgeOne 控制台创建新站点
2. 连接 GitHub 仓库：`YiShu5/meituan-review-generator`
3. 配置构建命令：`npm install && npm run build`
4. 配置输出目录：`.next`
5. 配置环境变量：
   - `DEEPSEEK_API_KEY`
   - `DEEPSEEK_API_URL`
   - `CALL_REPORT_ADMIN_TOKEN`
6. 点击部署

EdgeOne 会自动检测 Next.js 项目并配置相应的构建和运行环境。

### Vercel 部署

最简单的方式是使用 [Vercel Platform](https://vercel.com/new) 进行部署：

1. 将代码推送到 GitHub
2. 在 Vercel 中导入项目
3. 配置环境变量 `DEEPSEEK_API_KEY`
4. 点击部署

### 其他平台

项目可以部署到任何支持 Next.js 的平台，如：
- Netlify
- Railway
- AWS Amplify
- 自建服务器

## 开发指南

### 代码规范

项目使用 ESLint 进行代码检查：

```bash
npm run lint
```

### 构建生产版本

```bash
npm run build
```

### 启动生产服务器

```bash
npm start
```

## 技术支持

如有问题或建议，请联系：
- **技术支持**：黄超（豆芽号 25090825）

## 许可证

本项目为私有项目，保留所有权利。

---

**运营宝 YISU OPS Studio** - 让运营内容生成更简单、更智能 🚀
