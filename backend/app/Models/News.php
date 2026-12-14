<?php

namespace App\Models;

use App\Models\Concerns\SanitizesHtml;
use App\Models\Concerns\TracksChanges;
use Illuminate\Database\Eloquent\Model;

class News extends Model
{
    use TracksChanges, SanitizesHtml;

    protected $table = 'news';

    protected $guarded = ['id'];

    protected array $htmlAttributes = ['body'];

    protected $casts = [
        'gallery' => 'array',
        'is_featured' => 'boolean',
        'is_demo' => 'boolean',
        'publish_at' => 'datetime',
    ];

    public function category() { return $this->belongsTo(NewsCategory::class); }
    public function cover() { return $this->belongsTo(StoredFile::class, 'cover_file_id'); }

    protected $appends = ['gallery_images'];

    /** Fotos de la galería en su orden, solo las del disco público: [{id, url}]. */
    public function getGalleryImagesAttribute(): array
    {
        $ids = array_values(array_filter(array_map('intval', $this->gallery ?? [])));
        if (! $ids) {
            return [];
        }
        $files = StoredFile::whereIn('id', $ids)->where('disk', 'public')->get()->keyBy('id');

        return collect($ids)->filter(fn ($id) => isset($files[$id]))->map(fn ($id) => ['id' => $id, 'url' => $files[$id]->url])->values()->all();
    }

    /** Portada + galería, sin repetir: las fotos del carrusel del portal. */
    public function imageUrls(): array
    {
        return collect([$this->cover?->url])->merge(array_column($this->gallery_images, 'url'))->filter()->unique()->values()->all();
    }
    public function cat() { return $this->belongsTo(Cat::class); }
    public function author() { return $this->belongsTo(User::class, 'author_id'); }
}
