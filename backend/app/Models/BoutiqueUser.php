<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BoutiqueUser extends Model
{
    use HasUuids;

    protected $table = "boutique_users";

    public $timestamps = false;

    protected $fillable = [
        "boutique_id",
        "user_id",
        "role",
    ];

    public function boutique(): BelongsTo
    {
        return $this->belongsTo(Boutique::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
