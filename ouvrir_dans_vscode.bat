@echo off
echo ================================================
echo   AffiliPro - Ouverture dans VS Code
echo ================================================

:: Creer un raccourci sur le Bureau
set SHORTCUT=%USERPROFILE%\Desktop\AffiliPro.lnk
set TARGET=%~dp0
set ICON=%USERPROFILE%\AppData\Local\Programs\Microsoft VS Code\Code.exe

powershell -Command "$ws = New-Object -ComObject WScript.Shell; $s = $ws.CreateShortcut('%SHORTCUT%'); $s.TargetPath = '%USERPROFILE%\AppData\Local\Programs\Microsoft VS Code\Code.exe'; $s.Arguments = '\"%TARGET%\"'; $s.IconLocation = '%ICON%'; $s.Description = 'AffiliPro - Projet VS Code'; $s.Save()"

echo Raccourci cree sur le Bureau !

:: Ouvrir dans VS Code
start "" "%USERPROFILE%\AppData\Local\Programs\Microsoft VS Code\Code.exe" "%TARGET%"

echo VS Code ouvert !
echo.
echo Appuie sur une touche pour fermer...
pause > nul
