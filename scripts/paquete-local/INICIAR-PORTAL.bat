@echo off
chcp 65001 >nul
title Portal IDEAD - prueba local
cd /d "%~dp0"

where php >nul 2>nul
if errorlevel 1 (
  echo.
  echo  No se encontro PHP en este computador.
  echo  Instale Laragon (https://laragon.org/download/) y vuelva a abrir este archivo.
  echo  Si ya lo instalo, abra Laragon, menu "Tools" ^> "Path" ^> "Add Laragon to Path" y reinicie el equipo.
  echo.
  pause
  exit /b 1
)

php -r "exit(version_compare(PHP_VERSION, '8.3.0', '>=') ? 0 : 1);"
if errorlevel 1 (
  echo.
  echo  Su PHP es muy antiguo. El portal necesita PHP 8.3 o superior.
  echo  Instale Laragon (https://laragon.org/download/), que trae PHP 8.3 o mas reciente.
  echo.
  pause
  exit /b 1
)

php -r "exit(extension_loaded('pdo_sqlite') && extension_loaded('mbstring') && extension_loaded('fileinfo') ? 0 : 1);"
if errorlevel 1 (
  echo.
  echo  A su PHP le faltan extensiones: pdo_sqlite, mbstring o fileinfo.
  echo  En Laragon: clic derecho ^> PHP ^> Extensions y active pdo_sqlite, sqlite3, mbstring y fileinfo.
  echo.
  pause
  exit /b 1
)

cd backend
if not exist "public\storage" php artisan storage:link >nul 2>nul

echo.
echo  ============================================================
echo    PORTAL IDEAD - PRUEBA LOCAL
echo  ============================================================
echo    Portal publico:  http://127.0.0.1:8000
echo    Panel:           http://127.0.0.1:8000/admin/
echo    Usuario:         director@demo.idead.local
echo    Contrasena:      Demo-IDEAD-2026!
echo.
echo    NO CIERRE ESTA VENTANA mientras usa la pagina.
echo    Para apagar el portal, cierre esta ventana.
echo  ============================================================
echo.
start "" "http://127.0.0.1:8000"
php artisan serve --host=127.0.0.1 --port=8000
pause
