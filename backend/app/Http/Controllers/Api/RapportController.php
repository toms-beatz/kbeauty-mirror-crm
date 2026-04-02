<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Seance;
use Illuminate\Http\JsonResponse;

class RapportController extends Controller
{
    public function scan(Seance $seance): JsonResponse
    {
        if (!$seance->qr_scanne_at) {
            $seance->update(['qr_scanne_at' => now()]);
        }

        return response()->json([
            'seance_id' => $seance->id,
            'scanne' => true,
            'rapport_url' => $seance->rapport_url,
        ]);
    }
}