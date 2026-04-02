<?php

namespace App\Http\Controllers\Api\Miroir;

use App\Http\Controllers\Controller;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ConfigController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $miroir = $request->user();
        $miroir->load('config');

        $medias = Media::where('boutique_id', $miroir->boutique_id)
            ->where('actif', true)
            ->orderBy('ordre_affichage')
            ->get(['id', 'type', 'chemin_fichier', 'nom_affichage', 'checksum']);

        return response()->json([
            'config' => $miroir->config,
            'medias' => $medias,
        ]);
    }
}