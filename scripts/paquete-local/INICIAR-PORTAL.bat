@echo off
chcp 65001 >nul
title Portal IDEAD - prueba local
cd /d "%~dp0"

rem Busca el PHP de Laragon o XAMPP aunque no este configurado en el sistema.
call :buscarphp
where php >nul 2>nul
if errorlevel 1 (
  echo.
  echo  No se encontro PHP en este computador.
  echo  1. Instale Laragon desde https://laragon.org/download/ - version Full.
  echo  2. Abralo una vez y cierrelo.
  echo  3. Vuelva a abrir este archivo INICIAR-PORTAL.bat
  echo.
  pause
  exit /b 1
)

php -r "exit(version_compare(PHP_VERSION, '8.3.0', '>=') ? 0 : 1);"
if errorlevel 1 (
  echo.
  echo  Su PHP es muy antiguo. El portal necesita PHP 8.3 o superior.
  echo  Instale Laragon, desde https://laragon.org/download/ que trae PHP 8.3 o mas reciente.
  echo.
  pause
  exit /b 1
)

php -r "$f=[]; foreach(['pdo_sqlite','sqlite3','mbstring','fileinfo','openssl','ctype','tokenizer'] as $e) if(!extension_loaded($e)) $f[]=$e; if($f){echo implode(', ',$f); exit(1);}" > "%TEMP%\idead-ext.txt"
if errorlevel 1 (
  echo.
  echo  A su PHP le faltan estas extensiones:
  type "%TEMP%\idead-ext.txt"
  echo.
  echo  En Laragon: clic derecho ^> PHP ^> Extensions y active cada una de la lista.
  echo  Luego cierre esta ventana y vuelva a abrir INICIAR-PORTAL.bat
  echo.
  pause
  exit /b 1
)

if not exist "backend\vendor\autoload.php" (
  echo.
  echo  Faltan archivos del portal. Asegurese de haber hecho clic derecho ^> "Extraer todo"
  echo  y de abrir INICIAR-PORTAL.bat desde la carpeta extraida, no desde dentro del .zip
  echo.
  pause
  exit /b 1
)

rem Si otra copia del portal sigue encendida en el puerto 8000, el navegador mostraria la version vieja.
netstat -ano | findstr /c:"127.0.0.1:8000 " /c:"0.0.0.0:8000 " | findstr /i "LISTENING ESCUCHANDO" >nul
if not errorlevel 1 (
  echo.
  echo  Ya hay un portal encendido en este computador, probablemente una version anterior.
  echo  Cierre las otras ventanas negras del portal, o reinicie el computador,
  echo  y vuelva a abrir este archivo.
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
echo    Usuarios:        direccion@ / comunicaciones@ / presupuesto@demo.idead.local
echo    Contrasena:      Demo-IDEAD-2026!
echo.
echo    NO CIERRE ESTA VENTANA mientras usa la pagina.
echo    Para apagar el portal, cierre esta ventana.
echo  ============================================================
echo.
echo    Encendiendo el portal... el navegador se abrira en unos segundos.
echo.
rem Abre el navegador cuando el portal ya responde (espera hasta 30 segundos).
start "" /b powershell -NoProfile -Command "for($i=0;$i -lt 30;$i++){try{Invoke-WebRequest -UseBasicParsing http://127.0.0.1:8000/up -TimeoutSec 2 | Out-Null; break}catch{Start-Sleep 1}}; Start-Process 'http://127.0.0.1:8000'"
rem Servidor de PHP con limites amplios para documentos pesados (expedientes de hasta 100 MB).
cd public
php -d upload_max_filesize=200M -d post_max_size=210M -d memory_limit=512M -d max_execution_time=600 -d max_input_time=600 -S 127.0.0.1:8000 ..\vendor\laravel\framework\src\Illuminate\Foundation\resources\server.php
cd ..
echo.
echo  El portal se detuvo. Si aparece un error arriba, copielo y envielo para revisarlo.
echo  (Si dice que el puerto 8000 esta ocupado, cierre las otras ventanas negras del portal o reinicie el equipo.)
echo.
pause
exit /b 0

:buscarphp
if exist "C:\xampp\php\php.exe" set "PATH=C:\xampp\php;%PATH%"
for /d %%D in ("C:\laragon\bin\php\php-*" "D:\laragon\bin\php\php-*" "%USERPROFILE%\laragon\bin\php\php-*") do (
  if exist "%%~D\php.exe" set "PATH=%%~D;%PATH%"
)
exit /b 0
