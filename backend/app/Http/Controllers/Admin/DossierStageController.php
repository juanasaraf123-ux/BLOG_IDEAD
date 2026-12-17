<?php

namespace App\Http\Controllers\Admin;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

/** Etapas (carpetas de documentos) de cada sección de expedientes. */
class DossierStageController extends ResourceController
{
    protected string $model = \App\Models\DossierStage::class;
    protected string $viewPermission = 'dossiers.view';
    protected string $editPermission = 'dossiers.configure';
    protected array $with = ['section:id,name,slug'];
    protected array $searchable = ['name'];
    protected array $filterable = ['section_id', 'is_active'];
    protected string $orderBy = 'sort';
    protected string $orderDir = 'asc';

    protected function rules(Request $request, ?Model $item): array
    {
        return [
            'section_id' => 'required|exists:dossier_sections,id',
            'name' => 'required|string|max:150',
            'description' => 'nullable|string|max:2000',
            'is_optional' => 'boolean',
            'sort' => 'integer|min:0',
            'is_active' => 'boolean',
        ];
    }
}
