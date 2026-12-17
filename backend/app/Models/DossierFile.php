<?php

namespace App\Models;

use App\Models\Concerns\TracksChanges;
use Illuminate\Database\Eloquent\Model;

/** Documento de un expediente, guardado en el disco privado (solo se descarga con permiso). */
class DossierFile extends Model
{
    use TracksChanges;

    protected $guarded = ['id'];

    public function dossier() { return $this->belongsTo(Dossier::class); }
    public function stage() { return $this->belongsTo(DossierStage::class, 'stage_id'); }
    public function file() { return $this->belongsTo(StoredFile::class, 'file_id'); }
    public function creator() { return $this->belongsTo(User::class, 'created_by'); }
}
