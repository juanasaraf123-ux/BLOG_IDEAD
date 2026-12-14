<?php

namespace App\Models;

use App\Models\Concerns\TracksChanges;
use Illuminate\Database\Eloquent\Model;

class TeamUnit extends Model
{
    use TracksChanges;

    protected $table = 'team_units';

    protected $guarded = ['id'];

    protected $casts = [
        'is_active' => 'boolean',
    ];

    protected $appends = ['photo_url'];

    protected $hidden = ['photo'];

    public function photo() { return $this->belongsTo(StoredFile::class, 'photo_file_id'); }

    /** URL pública de la foto (solo archivos del disco público). */
    public function getPhotoUrlAttribute(): ?string
    {
        return $this->photo?->url;
    }
}
