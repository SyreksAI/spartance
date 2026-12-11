@echo off
setlocal
pushd "%~dp0" || exit /b 1

set "SPARTA_NODE=node.exe"
where node.exe >nul 2>nul
if errorlevel 1 set "SPARTA_NODE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
"%SPARTA_NODE%" --version >nul 2>nul
if errorlevel 1 (
  echo Node.js is required to start Sparta.
  goto failed
)

if not exist "node_modules\vite\bin\vite.js" (
  call npm.cmd ci
  if errorlevel 1 goto failed
)

if not defined BROWSER (
  if exist "%ProgramFiles%\Yandex\YandexBrowser\Application\browser.exe" set "BROWSER=%ProgramFiles%\Yandex\YandexBrowser\Application\browser.exe"
  if not defined BROWSER if exist "%LocalAppData%\Yandex\YandexBrowser\Application\browser.exe" set "BROWSER=%LocalAppData%\Yandex\YandexBrowser\Application\browser.exe"
  if not defined BROWSER if exist "%ProgramFiles(x86)%\Yandex\YandexBrowser\Application\browser.exe" set "BROWSER=%ProgramFiles(x86)%\Yandex\YandexBrowser\Application\browser.exe"
)

"%SPARTA_NODE%" "node_modules\vite\bin\vite.js" --host 127.0.0.1 --port 8766 --strictPort --open /
if errorlevel 1 goto failed
popd
exit /b 0

:failed
echo Sparta could not start. See the error above.
popd
pause
exit /b 1
