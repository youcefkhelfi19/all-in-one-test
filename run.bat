@echo off
cd /d "%~dp0"
if not exist node_modules\electron\dist (
  echo Installing...
  call npm install
  if not exist node_modules\electron\dist (
    echo Retrying with a download mirror...
    rmdir /s /q node_modules\electron 2>nul
    set ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
    call npm install
  )
)
call npm start
pause
