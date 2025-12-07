# GitHub 仓库设置指南

## 步骤 1：在 GitHub 创建新仓库

1. 访问 [GitHub](https://github.com)
2. 点击右上角的 **+** 按钮，选择 **New repository**
3. 填写仓库信息：
   - **Repository name**: `meipingbao-reviewx` 或 `美评宝-ReviewX`（推荐使用英文名称）
   - **Description**: `美评宝 ReviewX - AI 智能评价生成系统`
   - **Visibility**: 选择 Public（公开）或 Private（私有）
   - **不要**勾选 "Initialize this repository with a README"（我们已经有了）
4. 点击 **Create repository**

## 步骤 2：连接本地仓库到 GitHub

创建仓库后，GitHub 会显示设置说明。在项目目录中运行以下命令：

```bash
# 添加远程仓库（将 YOUR_USERNAME 替换为你的 GitHub 用户名）
git remote add origin https://github.com/YOUR_USERNAME/meipingbao-reviewx.git

# 或者使用 SSH（如果你配置了 SSH key）
git remote add origin git@github.com:YOUR_USERNAME/meipingbao-reviewx.git

# 推送代码到 GitHub
git branch -M main
git push -u origin main
```

## 步骤 3：验证推送

推送完成后，刷新 GitHub 仓库页面，你应该能看到所有文件已经上传。

## 后续更新代码

以后每次修改代码后，使用以下命令更新 GitHub：

```bash
# 添加所有更改
git add -A

# 提交更改
git commit -m "描述你的更改"

# 推送到 GitHub
git push origin main
```

## 注意事项

- `.env.local` 文件已被 `.gitignore` 忽略，不会上传到 GitHub（保护你的 API Key）
- 如果需要在其他设备上使用，记得创建 `.env.local` 文件并配置 API Key
- 建议在 GitHub 仓库的 Settings > Secrets 中配置环境变量（如果使用 GitHub Actions）

---

**技术支持**：黄超（豆芽号 25090825）













