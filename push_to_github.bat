@echo off
echo ========================================================
echo   World of Vasra - Pushing to GitHub
echo ========================================================
echo.

cd /d "%~dp0"

echo [1/5] Initializing Git repository...
git init

echo [2/5] Staging files...
git add .

echo [3/5] Creating initial commit...
git commit -m "feat: initial release of World of Vasra luxury e-commerce platform"

echo [4/5] Setting main branch...
git branch -M main

echo.
echo Checking GitHub CLI status...
where gh >nul 2>nul
if %errorlevel% equ 0 (
    echo Creating repository on GitHub via GitHub CLI...
    gh repo create world-of-vasra --public --source=. --remote=origin --push
) else (
    echo.
    echo GitHub CLI (gh) not detected.
    set /p REPO_URL="Enter your GitHub Repository URL (e.g. https://github.com/username/world-of-vasra.git): "
    if not "%REPO_URL%"=="" (
        git remote remove origin 2>nul
        git remote add origin %REPO_URL%
        git push -u origin main
    )
)

echo.
echo ========================================================
echo Finished! Check your GitHub repository.
echo ========================================================
pause
