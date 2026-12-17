<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Dossier;
use App\Models\DossierFile;
use App\Services\FileStorage;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

/** Documentos de los expedientes: carga (uno por uno, archivos pesados), cambio de etapa, descarga y borrado. */
class DossierFileController extends Controller
{
    private function canView(Request $request): void
    {
        $u = $request->user();
        abort_unless($u->hasPermission('dossiers.view') || $u->hasPermission('dossiers.manage'), 403, 'No tiene permiso para consultar expedientes.');
    }

    private function canManage(Request $request): void
    {
        abort_unless($request->user()->hasPermission('dossiers.manage'), 403, 'No tiene permiso para modificar expedientes.');
    }

    public function store(Request $request, int $dossierId, FileStorage $files)
    {
        $this->canManage($request);
        $dossier = Dossier::findOrFail($dossierId);
        $data = $request->validate([
            'file' => 'required|file',
            'stage_id' => 'nullable|exists:dossier_stages,id',
            'title' => 'nullable|string|max:255',
            'note' => 'nullable|string|max:500',
        ]);
        if (! empty($data['stage_id'])) {
            abort_unless($dossier->section->stages()->whereKey($data['stage_id'])->exists(), 422, 'La etapa no pertenece a esta sección.');
        }
        $stored = $files->store($request->file('file'), 'dossier', 'local');
        $f = DossierFile::create([
            'dossier_id' => $dossier->id, 'stage_id' => $data['stage_id'] ?? null, 'file_id' => $stored->id,
            'title' => ($data['title'] ?? null) ?: pathinfo($stored->original_name, PATHINFO_FILENAME), 'note' => $data['note'] ?? null,
            'created_by' => $request->user()->id,
        ]);
        $dossier->touch();
        Audit::log('dossier.file_upload', $dossier, ['file' => $stored->original_name, 'size' => $stored->size_bytes]);

        return response()->json(['id' => $f->id], 201);
    }

    public function update(Request $request, int $id)
    {
        $this->canManage($request);
        $f = DossierFile::with('dossier.section')->findOrFail($id);
        $data = $request->validate([
            'stage_id' => 'nullable|exists:dossier_stages,id',
            'title' => 'sometimes|required|string|max:255',
            'note' => 'nullable|string|max:500',
        ]);
        if (! empty($data['stage_id'])) {
            abort_unless($f->dossier->section->stages()->whereKey($data['stage_id'])->exists(), 422, 'La etapa no pertenece a esta sección.');
        }
        $f->update($data);

        return response()->json(['ok' => true]);
    }

    public function download(Request $request, int $id)
    {
        $this->canView($request);
        $f = DossierFile::with(['file', 'dossier'])->findOrFail($id);
        Audit::log('dossier.file_download', $f->dossier, ['file' => $f->file->original_name]);

        return Storage::disk($f->file->disk)->download($f->file->path, $f->file->original_name, [
            'Content-Type' => $f->file->mime,
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store',
        ]);
    }

    public function destroy(Request $request, int $id, FileStorage $files)
    {
        $this->canManage($request);
        $f = DossierFile::with(['file', 'dossier'])->findOrFail($id);
        $stored = $f->file;
        Audit::log('dossier.file_delete', $f->dossier, ['file' => $stored?->original_name]);
        $f->delete();
        if ($stored) {
            $files->delete($stored);
        }

        return response()->noContent();
    }
}
