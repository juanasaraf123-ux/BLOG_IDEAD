#!/usr/bin/env bash
# Genera portal-idead-prueba-local.zip: copia del portal para probar en un solo equipo Windows (Laragon/PHP 8.3+)
# sin Node ni MySQL. Incluye vendor/, el frontend compilado dentro de backend/public y una base SQLite
# con la información oficial precargada y los datos de DEMOSTRACIÓN. Nunca usar este paquete en producción.
# Uso: scripts/paquete-local.sh [carpeta_salida]
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="${1:-$ROOT/dist-local}"
WORK="$(mktemp -d)"
PKG="$WORK/portal-idead"
mkdir -p "$PKG" "$OUT"

(cd "$ROOT/frontend" && npm ci --silent && npm run build)
git -C "$ROOT" archive HEAD backend | tar -x -C "$PKG"
cp -r "$ROOT/frontend/dist/." "$PKG/backend/public/"
# El panel va como admin.html (ver routes/web.php: el servidor de PHP no admite la carpeta public/admin/).
mv "$PKG/backend/public/admin/index.html" "$PKG/backend/public/admin.html" && rmdir "$PKG/backend/public/admin"

cd "$PKG/backend"
composer install --no-dev --optimize-autoloader --no-interaction -q
find vendor -maxdepth 3 -name .git -type d -prune -exec rm -rf {} +
cp "$ROOT/scripts/paquete-local/env.local" .env
sed -i "s/^IDEAD_PSEUDONYM_KEY=.*/IDEAD_PSEUDONYM_KEY=$(openssl rand -hex 32)/" .env
php artisan key:generate -q
touch database/database.sqlite
php artisan migrate --seed --force -q
php artisan db:seed --class=DemoDataSeeder --force -q
# La información oficial se aplica de nuevo al final: deja como reales los CAT y programas oficiales.
php artisan db:seed --class=UniversidadTolimaSeeder --force -q
# Documentos reales de ejemplo (carpeta local, fuera del repositorio): se cargan como expedientes de prueba.
if [ -f "$ROOT/ejemplos-locales/manifest.json" ]; then
  php artisan idead:importar-expedientes "$ROOT/ejemplos-locales"
fi
rm -f storage/logs/*.log

cp "$ROOT/scripts/paquete-local/INICIAR-PORTAL.bat" "$ROOT/scripts/paquete-local/LEEME.txt" "$PKG/"
sed -i 's/\r*$/\r/' "$PKG/INICIAR-PORTAL.bat" "$PKG/LEEME.txt"
(cd "$WORK" && zip -qr -9 "$OUT/portal-idead-prueba-local.zip" portal-idead)
rm -rf "$WORK"
echo "Listo: $OUT/portal-idead-prueba-local.zip"
