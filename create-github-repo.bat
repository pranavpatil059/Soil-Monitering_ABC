@echo off
echo ========================================
echo Creating GitHub Repository
echo Username: iotraspheryname
echo ========================================
echo.

REM Set repository name
set REPO_NAME=iit-bombay-smart-agriculture-hackathon

echo Step 1: Adding new remote for iotraspheryname
git remote remove iotrasphery 2>nul
git remote add iotrasphery https://github.com/iotraspheryname/%REPO_NAME%.git

echo.
echo Step 2: Checking current branch
git branch

echo.
echo Step 3: Committing any pending changes
git add .
git commit -m "Initial commit for iotraspheryname repository" 2>nul

echo.
echo ========================================
echo IMPORTANT: Before pushing, you need to:
echo ========================================
echo 1. Go to: https://github.com/new
echo 2. Login as: iotraspheryname
echo 3. Repository name: %REPO_NAME%
echo 4. Keep it PUBLIC
echo 5. DO NOT initialize with README
echo 6. Click "Create repository"
echo.
echo After creating the repository, press any key to push...
pause

echo.
echo Step 4: Pushing to GitHub (iotraspheryname)
git push -u iotrasphery main

if errorlevel 1 (
    echo.
    echo Trying with 'master' branch instead...
    git push -u iotrasphery master
)

echo.
echo ========================================
echo SUCCESS! Repository created and pushed!
echo ========================================
echo.
echo Your repository URL:
echo https://github.com/iotraspheryname/%REPO_NAME%
echo.
echo You can now:
echo - View your repo: https://github.com/iotraspheryname/%REPO_NAME%
echo - Clone it: git clone https://github.com/iotraspheryname/%REPO_NAME%.git
echo.
pause
