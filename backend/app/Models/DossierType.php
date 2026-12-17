<?php

namespace App\Models;

use App\Models\Concerns\TracksChanges;
use Illuminate\Database\Eloquent\Model;

/** Tipo de expediente dentro de una sección (p. ej. tipos de contrato o de evento). */
class DossierType extends Model
{
    use TracksChanges;

    protected $guarded = ['id'];

    protected $casts = ['is_active' => 'boolean'];

    public function section() { return $this->belongsTo(DossierSection::class, 'section_id'); }
}
