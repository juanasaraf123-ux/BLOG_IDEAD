<?php

namespace App\Models;

use App\Models\Concerns\TracksChanges;
use Illuminate\Database\Eloquent\Model;

/** Etapa o carpeta de documentos dentro de una sección (p. ej. «Etapa precontractual»). */
class DossierStage extends Model
{
    use TracksChanges;

    protected $guarded = ['id'];

    protected $casts = ['is_active' => 'boolean', 'is_optional' => 'boolean'];

    public function section() { return $this->belongsTo(DossierSection::class, 'section_id'); }
}
