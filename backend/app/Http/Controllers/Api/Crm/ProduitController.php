<?php

namespace App\Http\Controllers\Api\Crm;

use App\Http\Controllers\Controller;
use App\Models\Produit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProduitController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $boutiqueId = $request->attributes->get('boutique_id');

        return response()->json(
            Produit::where('boutique_id', $boutiqueId)->orderBy('nom')->paginate(25)
        );
    }

    public function store(Request $request): JsonResponse
    {
        $boutiqueId = $request->attributes->get('boutique_id');

        $data = $request->validate([
            'nom' => 'required|string|max:200',
            'description' => 'nullable|string',
            'tags' => 'nullable|array',
            'tags.*' => 'string|max:50',
            'prix' => 'nullable|numeric|min:0',
            'url_produit' => 'nullable|url|max:500',
            'image_url' => 'nullable|url|max:500',
            'mis_en_avant' => 'boolean',
            'actif' => 'boolean',
        ]);

        $data['boutique_id'] = $boutiqueId;

        return response()->json(Produit::create($data), 201);
    }

    public function show(Request $request, Produit $produit): JsonResponse
    {
        $this->authorizeBoutique($request, $produit);
        return response()->json($produit);
    }

    public function update(Request $request, Produit $produit): JsonResponse
    {
        $this->authorizeBoutique($request, $produit);

        $data = $request->validate([
            'nom' => 'sometimes|string|max:200',
            'description' => 'nullable|string',
            'tags' => 'nullable|array',
            'tags.*' => 'string|max:50',
            'prix' => 'nullable|numeric|min:0',
            'url_produit' => 'nullable|url|max:500',
            'image_url' => 'nullable|url|max:500',
            'mis_en_avant' => 'boolean',
            'actif' => 'boolean',
        ]);

        $produit->update($data);
        return response()->json($produit);
    }

    public function destroy(Request $request, Produit $produit): JsonResponse
    {
        $this->authorizeBoutique($request, $produit);
        $produit->delete();
        return response()->json(null, 204);
    }

    public function syncShopify(Request $request): JsonResponse
    {
        // TODO: Implémentation sync Shopify
        return response()->json(['message' => 'Sync Shopify non encore implémenté'], 501);
    }

    private function authorizeBoutique(Request $request, Produit $produit): void
    {
        if ($produit->boutique_id !== $request->attributes->get('boutique_id')) {
            abort(403, 'Accès interdit');
        }
    }
}