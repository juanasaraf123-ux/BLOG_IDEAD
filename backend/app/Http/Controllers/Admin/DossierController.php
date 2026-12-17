<?php

namespace App\Http\Controllers\Admin;

use App\Models\Dossier;
use App\Models\DossierFile;
use App\Services\FileStorage;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Expedientes (un contrato, un proyecto, un presupuesto, un evento…) con sus documentos por etapa.
 * Presupuesto/caja menor los crea y edita (dossiers.manage); la Dirección los consulta (dossiers.view).
 */
class DossierController extends ResourceController
{
    protected string $model = Dossier::class;
    protected string $viewPermission = 'dossiers.view';
    protected string $editPermission = 'dossiers.manage';
    protected array $with = ['type:id,name', 'section:id,slug,name'];
    protected array $searchable = ['title', 'code', 'counterpart'];
    protected array $filterable = ['section_id', 'type_id', 'year', 'status'];
    protected string $orderBy = 'updated_at';
    protected string $orderDir = 'desc';

    protected function query(Request $request): Builder
    {
        return parent::query($request)->withCount([
            'files',
            'files as stages_done' => fn ($q) => $q->select(DB::raw('count(distinct stage_id)')),
        ]);
    }

    protected function rules(Request $request, ?Model $item): array
    {
        return [
            'section_id' => ($item ? 'sometimes|' : 'required|').'exists:dossier_sections,id',
            'type_id' => 'nullable|exists:dossier_types,id',
            'title' => 'required|string|max:500',
            'code' => 'nullable|string|max:80',
            'year' => 'nullable|integer|min:1980|max:2100',
            'counterpart' => 'nullable|string|max:255',
            'amount' => 'nullable|numeric|min:0|max:9999999999999999',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date',
            'status' => 'nullable|in:en_curso,cerrado',
            'notes' => 'nullable|string|max:5000',
        ];
    }

    protected function prepare(Request $request, array $data, ?Model $item): array
    {
        $data['updated_by'] = $request->user()->id;
        if (! $item) {
            $data['created_by'] = $request->user()->id;
            $data['status'] ??= 'en_curso';
        }

        return parent::prepare($request, $data, $item);
    }

    public function show(Request $request, int $id)
    {
        $this->authorizeView($request);
        $item = $this->query($request)->with(['section.stages', 'creator:id,name'])->findOrFail($id);
        $data = $item->toArray();
        $data['files'] = DossierFile::with(['file:id,original_name,mime,size_bytes', 'creator:id,name'])
            ->where('dossier_id', $item->id)->orderBy('id')->get()
            ->map(fn ($f) => [
                'id' => $f->id, 'stage_id' => $f->stage_id, 'title' => $f->title, 'note' => $f->note,
                'name' => $f->file?->original_name, 'mime' => $f->file?->mime, 'size' => $f->file?->size_bytes,
                'by' => $f->creator?->name, 'at' => $f->created_at?->toIso8601String(),
            ]);

        return $data;
    }

    /** Al borrar un expediente se borran también sus archivos del disco. */
    public function destroy(Request $request, int $id)
    {
        $item = $this->query($request)->findOrFail($id);
        $this->authorizeEdit($request, $item);
        $storage = app(FileStorage::class);
        DB::transaction(function () use ($item, $storage) {
            foreach ($item->files()->with('file')->get() as $f) {
                $stored = $f->file;
                $f->delete();
                if ($stored) {
                    $storage->delete($stored);
                }
            }
            $item->delete();
        });

        return response()->noContent();
    }
}
