# 将本仓库推送到 https://github.com/zns226/maiyimedwebsite.git
# 用法：在项目根目录执行 .\push-to-github.ps1

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

$git = Join-Path $PSScriptRoot ".tools\MinGit\cmd\git.exe"
$gh = Join-Path $PSScriptRoot ".tools\gh\bin\gh.exe"

if (-not (Test-Path $git)) {
  Write-Host "缺少便携 Git：.tools\MinGit。请先让助手重新下载，或安装官方 Git。" -ForegroundColor Red
  exit 1
}
if (-not (Test-Path $gh)) {
  Write-Host "缺少 GitHub CLI：.tools\gh。请先让助手重新下载，或安装 gh。" -ForegroundColor Red
  exit 1
}

$env:Path = "$(Split-Path $git);$(Split-Path $gh);" + $env:Path

Write-Host "1) GitHub 登录（浏览器授权）..." -ForegroundColor Cyan
gh auth status 2>$null
if ($LASTEXITCODE -ne 0) {
  Write-Host "即将打开浏览器登录 GitHub。若卡住，可改用 Personal Access Token：" -ForegroundColor Yellow
  Write-Host "  1. 打开 https://github.com/settings/tokens"
  Write-Host "  2. 生成 classic token（勾选 repo）"
  Write-Host "  3. 执行: gh auth login --with-token   然后粘贴 token 回车"
  gh auth login --hostname github.com --git-protocol https --web
  if ($LASTEXITCODE -ne 0) {
    Write-Host "登录失败，请检查网络后重试。" -ForegroundColor Red
    exit 1
  }
}

gh auth setup-git | Out-Null

if (-not (Test-Path ".git")) {
  git init -b main
}

$remote = git remote get-url origin 2>$null
if (-not $remote) {
  git remote add origin "https://github.com/zns226/maiyimedwebsite.git"
} else {
  git remote set-url origin "https://github.com/zns226/maiyimedwebsite.git"
}

Write-Host "2) 提交本地代码..." -ForegroundColor Cyan
git add -A
$pending = git status --porcelain
if ($pending) {
  $env:GIT_AUTHOR_NAME = if ($env:GIT_AUTHOR_NAME) { $env:GIT_AUTHOR_NAME } else { "zns226" }
  $env:GIT_AUTHOR_EMAIL = if ($env:GIT_AUTHOR_EMAIL) { $env:GIT_AUTHOR_EMAIL } else { "zns071211@outlook.com" }
  $env:GIT_COMMITTER_NAME = $env:GIT_AUTHOR_NAME
  $env:GIT_COMMITTER_EMAIL = $env:GIT_AUTHOR_EMAIL
  git commit -m "Initial commit: Maiyemed GEO portal with oral gel SSOT and ICP."
} else {
  Write-Host "没有新的未提交变更（可能已提交）。"
}

Write-Host "3) 推送到 GitHub..." -ForegroundColor Cyan
git push -u origin main
if ($LASTEXITCODE -ne 0) {
  Write-Host "main 推送失败，尝试 master..." -ForegroundColor Yellow
  git branch -M main
  git push -u origin main
}

Write-Host ""
Write-Host "完成：https://github.com/zns226/maiyimedwebsite" -ForegroundColor Green
