<?php

namespace App\Http\Controllers\Api\Crm;

use App\Http\Controllers\Controller;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MediaController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $boutiqueId = $request->attributes->get('boutique_id');

        return response()->json(
            Media::where('boutique_id', $boutiqueId)->orderBy('ordre_affichage')->get()
        );
    }

    public function store(Request $request): JsonResponse
    {
        $boutiqueId = $request->attributes->get('boutique_id');

        $request->validate([
            'fichier' => 'required|file|max:51200',
            'type' => 'required|in:video,image',
            'nom_affichage' => 'nullable|string|max:150',
        ]);

        $file = $request->file('fichier');
        $path = $file->store("medias/{$boutiqueId}", 'public');
        $checksum = hash_file('sha256', $file->getRealPath());

        $maxOrdre = Media::where('boutique_id', $boutiqueId)->max('ordre_affichage') ?? 0;

        $media = Media::create([
            'boutique_id' => $boutiqueId,
            'type' => $request->type,
            'chemin_fichier' => $path,
            'nom_affichage' => $request->nom_affichage ?? $file->getClientOriginalName(),
            'checksum' => $checksum,
            'ordre_affichage' => $maxOrdre + 1,
            'actif' => true,
        ]);

        return response()->json($media, 201);
    }

    public function show(Request $request, Media $media): JsonResponse
    {
        $this->authorizeBoutique($request, $media);
        return response()->json($media);
    }

    public function update(Request $request, Media $media): JsonResponse
    {
        $this->authorizeBoutique($request, $media);

        $data = $request->validate([
            'nom_affichage' => 'sometimes|string|max:150',
            'actif' => 'sometimes|boolean',
        ]);

        $media->update($data);
        return response()->json($media);
    }

    public function destroy(Request $request, Media $media): JsonResponse
    {
        $this->authorizeBoutique($request, $media);
        $media->delete();
        return response()->json(null, 204);
    }

    public function reorder(Request $request): JsonResponse
    {
        $boutiqueId = $request->attributes->get('boutique_id');

        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'uuid|exists:medias,id',
        ]);

        foreach ($request->ids as $index => $id) {
            Media::where('id', $id)
                ->where('boutique_id', $boutiqueId)
                ->update(['ordre_affichage' => $index + 1]);
        }

        return response()->json(['message' => 'Ordre mis à jour']);
    }

    private function authorizeBoutique(Request $request, Media $media): void
    {
        if ($media->boutique_id !== $request->attributes->get('boutique_id')) {
            abort(403, 'Accès interdit');
        }
    }
}