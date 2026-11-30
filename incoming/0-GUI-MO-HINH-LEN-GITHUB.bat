@echo off
rem Gui mo hinh moi len GitHub cho Claude (English Quest).
rem Cach dung: chep file .glb vao thu muc incoming nay, roi nhap dup vao file nay.
chcp 65001 >nul
cd /d "%~dp0.."
echo.
echo [1/3] Lay phan moi tu GitHub ve truoc...
git pull --no-rebase --no-edit origin fable/web-rebuild || goto loi
echo.
echo [2/3] Ghi cac file moi trong thu muc incoming...
git add incoming
git diff --cached --quiet && (echo Khong co file moi nao trong thu muc incoming. & goto xong)
git commit -m "Mo hinh moi trong incoming" || goto loi
echo.
echo [3/3] Day len GitHub...
git push origin fable/web-rebuild || goto loi
echo.
echo ===== XONG =====
echo Nhan cho Claude: "co mo hinh moi trong incoming", kem mo ta tung cai (vi du: con bo cap cho Sa mac).
goto xong
:loi
echo.
echo ===== CO LOI =====
echo Chup man hinh cua so nay gui Claude. Dung chay lai lenh khac.
:xong
echo.
pause
