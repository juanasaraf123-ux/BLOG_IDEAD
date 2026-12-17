<?php

namespace App\Models;

use App\Models\Concerns\TracksChanges;
use Illuminate\Database\Eloquent\Model;

/** Sección de expedientes (Contratos, Proyectos, Presupuesto, Eventos…), configurable desde el panel. */
class DossierSection extends Model
{
    use TracksChanges;

    protected $guarded = ['id'];

    protected $casts = ['is_active' => 'boolean'];

    public function stages() { return $this->hasMany(DossierStage::class, 'section_id')->orderBy('sort')->orderBy('id'); }
    public function types() { return $this->hasMany(DossierType::class, 'section_id')->orderBy('sort')->orderBy('name'); }
    public function dossiers() { return $this->hasMany(Dossier::class, 'section_id'); }
}
