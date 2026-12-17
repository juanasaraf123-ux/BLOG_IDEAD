<?php

namespace App\Models;

use App\Models\Concerns\TracksChanges;
use Illuminate\Database\Eloquent\Model;

/** Expediente: un contrato, proyecto, presupuesto o evento con sus documentos organizados por etapa. */
class Dossier extends Model
{
    use TracksChanges;

    protected $guarded = ['id'];

    protected $casts = ['amount' => 'decimal:2', 'start_date' => 'date:Y-m-d', 'end_date' => 'date:Y-m-d', 'year' => 'integer'];

    public function section() { return $this->belongsTo(DossierSection::class, 'section_id'); }
    public function type() { return $this->belongsTo(DossierType::class, 'type_id'); }
    public function files() { return $this->hasMany(DossierFile::class)->orderBy('id'); }
    public function creator() { return $this->belongsTo(User::class, 'created_by'); }
}
