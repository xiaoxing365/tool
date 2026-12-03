@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo.
echo ============================================
echo   小兴365 工具站 - 一键构建
echo   只生成本地文件，不包含任何 git 推送/提交
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [错误] 没有找到 node，请先安装 Node.js 并加入 PATH。
  echo.
  pause
  exit /b 1
)

echo [1/2] 生成首页、工具页 SEO 与 sitemap...
node build.js
if errorlevel 1 (
  echo [失败] 构建脚本报错，已停止。
  echo.
  pause
  exit /b 1
)

echo.
echo [2/2] 自检...
node verify.js
if errorlevel 1 (
  echo [失败] 自检发现问题，请按上面的提示修复。
  echo.
  pause
  exit /b 1
)

echo.
echo ============================================
echo   构建完成，全部检查通过。
echo ============================================
echo.
echo [3/3] 本次改动的文件（git status）：
echo.
git status --short 2>nul
echo.
echo   本站没有 dist 之类的产物目录：仓库根就是线上根目录，
echo   上面列出的文件一起提交推送，就等于发布。
echo   注意 domain-price 下的 index.html / page.css / app.js / coupons.js / registrars.js
echo   要一起提交，缺一个线上就 404。
echo.
pause
