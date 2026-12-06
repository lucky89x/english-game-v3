@echo off
rem (05/12) Thu nho mo hinh qua lon roi gui len GitHub cho Claude (English Quest). Dung file nay thay cho 0-GUI-MO-HINH-LEN-GITHUB.bat.
rem GitHub tu choi file tren 100 MB. File .glb moi tren 45 MB duoc Blender thu nho (200.000 tam giac, anh 2048) truoc khi gui;
rem file goc chuyen vao incoming\goc va KHONG gui len. Neu lan gui truoc bi loi vi file qua lon, file nay tu go lan gui do.
chcp 65001 >nul
if /i not "%~1"=="tam" (
  copy /y "%~f0" "%TEMP%\eq-gui-mo-hinh.bat" >nul
  call "%TEMP%\eq-gui-mo-hinh.bat" tam "%~dp0"
  exit /b
)
cd /d "%~2.."
setlocal EnableDelayedExpansion
set "NHANH=fable/web-rebuild"
echo.
echo [1/4] Lay phan moi tu GitHub ve truoc...
git pull --no-rebase --no-edit origin %NHANH% || goto loi
set CHUA=0
set KHAC=0
for /f "delims=" %%m in ('git log origin/%NHANH%..HEAD --no-merges --format^=%%s') do (
  set /a CHUA+=1
  if not "%%m"=="Mo hinh moi trong incoming" set /a KHAC+=1
)
if !CHUA! gtr 0 if !KHAC!==0 (
  echo Go lan gui bi loi truoc do, cac file van giu nguyen tren may...
  git reset -q --soft origin/%NHANH% || goto loi
  git reset -q -- incoming
)
echo.
echo [2/4] Thu nho file tren 45 MB...
set "BL="
for /f "delims=" %%b in ('where blender 2^>nul') do if not defined BL set "BL=%%b"
if not defined BL for /d %%d in ("%ProgramFiles%\Blender Foundation\Blender*") do if exist "%%d\blender.exe" set "BL=%%d\blender.exe"
if not exist incoming\goc mkdir incoming\goc
set SO=0
for %%f in (incoming\*.glb) do (
  git ls-files --error-unmatch "%%~ff" >nul 2>&1
  if errorlevel 1 if %%~zf gtr 47185920 (
    if not defined BL (
      echo Khong tim thay Blender tren may nen khong thu nho duoc %%~nxf
      goto loi
    )
    set "TEN=%%~nf"
    set "TEN=!TEN: =_!"
    set "TEN=!TEN:(=!"
    set "TEN=!TEN:)=!"
    echo   %%~nxf  %%~zf byte, dang thu nho, moi file 1-3 phut...
    "!BL!" -b --factory-startup -P tools\tripo\shrink_incoming.py -- "%%~ff" "incoming\!TEN!_nho.glb" > "%TEMP%\eq-thu-nho.log" 2>&1
    if not exist "incoming\!TEN!_nho.glb" (
      echo Loi khi thu nho %%~nxf. Gui Claude file %TEMP%\eq-thu-nho.log
      goto loi
    )
    move /y "%%~ff" "incoming\goc\" >nul
    set /a SO+=1
  )
)
echo   Da thu nho !SO! file. File goc nam trong incoming\goc.
echo.
echo [3/4] Ghi cac file moi trong thu muc incoming...
git add incoming
git diff --cached --quiet && (echo Khong co file moi nao trong thu muc incoming. & goto xong)
git commit -m "Mo hinh moi trong incoming" || goto loi
echo.
echo [4/4] Day len GitHub...
git push origin %NHANH% && goto daxong
echo Tren GitHub vua co phan moi, lay ve roi gui lai...
git pull --no-rebase --no-edit origin %NHANH% || goto loi
git push origin %NHANH% || goto loi
:daxong
echo.
echo ===== XONG =====
echo Nhan cho Claude: "co mo hinh moi trong incoming", kem mo ta tung cai.
goto xong
:loi
echo.
echo ===== CO LOI =====
echo Chup man hinh cua so nay gui Claude. Dung chay lai lenh khac.
:xong
echo.
pause
