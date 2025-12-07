# 美评宝 ReviewX - 推送到 GitHub 脚本
# 使用方法：在创建 GitHub 仓库后，修改下面的 YOUR_USERNAME 和 REPO_NAME

param(
    [string]$GitHubUsername = "",
    [string]$RepoName = "meipingbao-reviewx"
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  美评宝 ReviewX - GitHub 推送脚本" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 检查是否提供了 GitHub 用户名
if ([string]::IsNullOrEmpty($GitHubUsername)) {
    $GitHubUsername = Read-Host "请输入你的 GitHub 用户名"
}

if ([string]::IsNullOrEmpty($GitHubUsername)) {
    Write-Host "错误：GitHub 用户名不能为空！" -ForegroundColor Red
    exit 1
}

# 检查远程仓库是否已存在
$remoteExists = git remote get-url origin 2>$null

if ($remoteExists) {
    Write-Host "检测到已存在的远程仓库：" -ForegroundColor Yellow
    Write-Host "  $remoteExists" -ForegroundColor Gray
    $update = Read-Host "是否要更新远程仓库地址？(y/n)"
    if ($update -eq "y" -or $update -eq "Y") {
        git remote remove origin
    } else {
        Write-Host "使用现有远程仓库..." -ForegroundColor Green
        git push -u origin main
        exit 0
    }
}

# 设置远程仓库
$repoUrl = "https://github.com/$GitHubUsername/$RepoName.git"
Write-Host "设置远程仓库：$repoUrl" -ForegroundColor Green
git remote add origin $repoUrl

# 检查当前分支
$currentBranch = git branch --show-current
Write-Host "当前分支：$currentBranch" -ForegroundColor Green

# 确保在 main 分支
if ($currentBranch -ne "main") {
    Write-Host "切换到 main 分支..." -ForegroundColor Yellow
    git checkout -b main
}

# 添加所有文件
Write-Host "添加所有文件..." -ForegroundColor Green
git add -A

# 检查是否有未提交的更改
$status = git status --porcelain
if ($status) {
    Write-Host "提交更改..." -ForegroundColor Green
    git commit -m "feat: 更新美评宝 ReviewX 项目文件"
} else {
    Write-Host "没有需要提交的更改" -ForegroundColor Yellow
}

# 推送到 GitHub
Write-Host ""
Write-Host "推送到 GitHub..." -ForegroundColor Green
Write-Host "如果这是第一次推送，GitHub 可能会要求你输入用户名和密码（或 Personal Access Token）" -ForegroundColor Yellow
Write-Host ""

try {
    git push -u origin main
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "  推送成功！" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "访问你的仓库：" -ForegroundColor Cyan
    Write-Host "  https://github.com/$GitHubUsername/$RepoName" -ForegroundColor Blue
} catch {
    Write-Host ""
    Write-Host "推送失败！请检查：" -ForegroundColor Red
    Write-Host "  1. 是否已在 GitHub 创建了名为 '$RepoName' 的仓库" -ForegroundColor Yellow
    Write-Host "  2. 仓库地址是否正确：$repoUrl" -ForegroundColor Yellow
    Write-Host "  3. 是否有推送权限" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "如果还没有创建仓库，请访问：" -ForegroundColor Cyan
    Write-Host "  https://github.com/new" -ForegroundColor Blue
    Write-Host ""
    Write-Host "仓库名称建议：$RepoName" -ForegroundColor Yellow
}













