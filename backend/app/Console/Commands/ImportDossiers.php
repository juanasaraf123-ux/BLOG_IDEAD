<?php

namespace App\Console\Commands;

use App\Models\Dossier;
use App\Models\DossierFile;
use App\Models\DossierSection;
use App\Models\User;
use App\Services\FileStorage;
use Illuminate\Console\Command;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Auth;

/**
 * Carga expedientes y sus documentos desde una carpeta con un manifest.json (lote de documentos reales).
 * Los datos van en el manifiesto, no en el código. Se puede repetir: no duplica expedientes ni documentos.
 *
 * manifest.json: {"usuario": "correo", "expedientes": [{"seccion": "contratos", "tipo": "OPS", "codigo": "...", "vigencia": 2026,
 *   "titulo": "...", "contraparte": "...", "valor": 0, "inicio": "AAAA-MM-DD", "fin": "...", "estado": "en_curso|cerrado",
 *   "documentos": [{"archivo": "nombre.pdf", "etapa": "Nombre de la etapa", "titulo": "opcional"}]}]}
 */
class ImportDossiers extends Command
{
    protected $signature = 'idead:importar-expedientes {carpeta : Carpeta con manifest.json y los archivos}';

    protected $description = 'Carga expedientes y sus documentos desde una carpeta (manifest.json)';

    public function handle(FileStorage $storage): int
    {
        $dir = rtrim($this->argument('carpeta'), '/\\');
        $manifest = json_decode((string) @file_get_contents("$dir/manifest.json"), true);
        if (! is_array($manifest)) {
            $this->error("No se encontró un manifest.json válido en $dir");

            return self::FAILURE;
        }
        $user = User::where('email', $manifest['usuario'] ?? '')->first();
        if ($user) {
            Auth::login($user);
        }
        foreach ($manifest['expedientes'] ?? [] as $e) {
            $section = DossierSection::with(['stages', 'types'])->where('slug', $e['seccion'])->first();
            if (! $section) {
                $this->warn("Sección no encontrada: {$e['seccion']}");

                continue;
            }
            $type = isset($e['tipo']) ? $section->types->firstWhere('name', $e['tipo']) ?? $section->types()->create(['name' => $e['tipo']]) : null;
            $dossier = Dossier::firstOrCreate(
                ['section_id' => $section->id, 'title' => $e['titulo']],
                [
                    'type_id' => $type?->id, 'code' => $e['codigo'] ?? null, 'year' => $e['vigencia'] ?? null, 'counterpart' => $e['contraparte'] ?? null,
                    'amount' => $e['valor'] ?? null, 'start_date' => $e['inicio'] ?? null, 'end_date' => $e['fin'] ?? null,
                    'status' => $e['estado'] ?? 'en_curso', 'created_by' => $user?->id, 'updated_by' => $user?->id,
                ]
            );
            foreach ($e['documentos'] ?? [] as $d) {
                $path = "$dir/{$d['archivo']}";
                if (! is_file($path)) {
                    $this->warn("Archivo no encontrado: {$d['archivo']}");

                    continue;
                }
                $title = $d['titulo'] ?? pathinfo($d['archivo'], PATHINFO_FILENAME);
                if (DossierFile::where('dossier_id', $dossier->id)->where('title', $title)->exists()) {
                    continue;
                }
                $stage = isset($d['etapa']) ? $section->stages->firstWhere('name', $d['etapa']) : null;
                $stored = $storage->store(new UploadedFile($path, basename($path), null, null, true), 'dossier', 'local');
                DossierFile::create(['dossier_id' => $dossier->id, 'stage_id' => $stage?->id, 'file_id' => $stored->id, 'title' => $title, 'created_by' => $user?->id]);
                $this->line("  + {$section->name} · {$title}");
            }
        }
        $this->info('Expedientes cargados.');

        return self::SUCCESS;
    }
}
