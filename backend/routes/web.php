<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
 * En producción el portal (frontend/dist) lo sirve Nginx/Apache y Laravel solo expone la API.
 * «Modo local» (paquete de pruebas en un solo equipo): si el frontend compilado está copiado en
 * public/ (index.html y admin.html, que es frontend/dist/admin/index.html), Laravel sirve también
 * el portal y el panel. El panel va como admin.html y no en public/admin/: el servidor de PHP
 * tomaría esa carpeta como script y Laravel recibiría mal las rutas /admin/... .
 */
$spa = function (string $file) {
    $path = public_path($file);

    return is_file($path) ? response()->file($path, ['Content-Type' => 'text/html; charset=UTF-8', 'Cache-Control' => 'no-cache']) : null;
};

Route::get('/', fn () => $spa('index.html') ?? redirect(config('app.portal_url')));

Route::get('/admin/{any?}', fn () => $spa('admin.html') ?? abort(404))->where('any', '.*');

// Rutas del portal (/cat/..., /programas, ...) en modo local; nunca para la API.
Route::fallback(function (Request $request) use ($spa) {
    abort_if($request->is('api/*', 'sanctum/*', 'storage/*'), 404);

    return $spa('index.html') ?? abort(404);
});
