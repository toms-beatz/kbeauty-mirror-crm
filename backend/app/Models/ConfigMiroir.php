<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class ConfigMiroir extends Model
{
    use HasFactory, HasUuids;

    protected $table = "config_miroir";

    public $timestamps = false;

    const UPDATED_AT = "updated_at";

    protected $fillable = [
        "boutique_id",
        "miroir_id",
        "couleur_primaire",
        "couleur_fond",
        "typographie",
        "fond_anime",
        "theme_fond_anime",
        "logo_url",
        "volume",
    ];

    protected function casts(): array
    {
        return [
            "fond_anime" => "boolean",
            "volume" => "integer",
        ];
    }

    public function boutique(): BelongsTo
    {
        return $this->belongsTo(Boutique::class);
    }

    public function miroir(): BelongsTo
    {
        return $this->belongsTo(Miroir::class);
    }
}
