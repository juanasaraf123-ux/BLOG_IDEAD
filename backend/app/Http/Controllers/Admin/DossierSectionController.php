<?php

namespace App\Http\Controllers\Admin;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

/** Secciones de expedientes (Contratos, Proyectos, Presupuesto, Eventos…): se crean y renombran desde el panel. */
class DossierSectionController extends ResourceController
{
    protected string $model = \App\Models\DossierSection::class;
    protected string $viewPermission = 'dossiers.view';
    protected string $editPermission = 'dossiers.configure';
    protected array $with = ['stages', 'types'];
    protected array $searchable = ['name'];
    protected array $filterable = ['slug', 'is_active'];
    protected string $orderBy = 'sort';
    protected string $orderDir = 'asc';
    protected ?string $slugFrom = 'name';

    protected function rules(Request $request, ?Model $item): array
    {
        $label = 'nullable|string|max:80';

        return [
            'name' => 'required|string|max:120',
            'description' => 'nullable|string|max:2000',
            'icon' => 'nullable|string|max:40',
            'label_code' => $label, 'label_type' => $label, 'label_counterpart' => $label,
            'label_amount' => $label, 'label_start' => $label, 'label_end' => $label,
            'sort' => 'integer|min:0',
            'is_active' => 'boolean',
        ];
    }

    public function destroy(Request $request, int $id)
    {
        $item = $this->query($request)->findOrFail($id);
        $this->authorizeEdit($request, $item);
        abort_if($item->dossiers()->exists(), 422, 'La sección tiene expedientes: muévalos o elimínelos antes, o desactive la sección.');
        $item->delete();

        return response()->noContent();
    }
}
