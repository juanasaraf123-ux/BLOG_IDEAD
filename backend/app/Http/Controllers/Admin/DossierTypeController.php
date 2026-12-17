<?php

namespace App\Http\Controllers\Admin;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

/** Tipos de expediente de cada sección (p. ej. tipos de contrato o de evento). */
class DossierTypeController extends ResourceController
{
    protected string $model = \App\Models\DossierType::class;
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

            'sort' => 'integer|min:0',
            'is_active' => 'boolean',
        ];
    }
}
