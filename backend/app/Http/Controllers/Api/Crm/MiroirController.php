<?php

namespace App\Http\Controllers\Api\Crm;

use App\Http\Controllers\Controller;
use App\Models\ConfigMiroir;
use App\Models\Miroir;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class MiroirController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $boutiqueId = $request->attributes->get('boutique_id');

        return response()->json(
            Miroir::where('boutique_id', $boutiqueId)->with('config')->get()
        );
    }

    public function store(Request $request): JsonResponse
    {
        $boutiqueId = $request->attributes->get('boutique_id');

        $data = $request->validate([
            'nom' => 'required|string|max:100',
            'adresse_mac' => 'required|string|max:17|unique:miroirs,adresse_mac',
        ]);

        $data['boutique_id'] = $boutiqueId;
        $data['token_device'] = Str::random(64);

        $miroir = Miroir::create($data);

        return response()->json($miroir, 201);
    }

    public function show(Request $request, Miroir $miroir): JsonResponse
    {
        $this->authorizeBoutique($request, $miroir);
        return response()->json($miroir->load('config'));
    }

    public function update(Request $request, Miroir $miroir): JsonResponse
    {
        $this->authorizeBoutique($request, $miroir);

        $data = $request->validate([
            'nom' => 'sometimes|string|max:100',
        ]);

        $miroir->update($data);
        return response()->json($miroir);
    }

    public function destroy(Request $request, Miroir $miroir): JsonResponse
    {
        $this->authorizeBoutique($request, $miroir);
        $miroir->delete();
        return response()->json(null, 204);
    }

    public function updateConfig(Request $request, Miroir $miroir): JsonResponse
    {
        $this->authorizeBoutique($request, $miroir);

        $data = $request->validate([
            'couleur_primaire' => 'sometimes|string|max:7',
            'couleur_fond' => 'sometimes|string|max:7',
            'typographie' => 'sometimes|string|max:50',
            'fond_anime' => 'sometimes|boolean',
            'theme_fond_anime' => 'nullable|string|max:50',
            'logo_url' => 'nullable|string|max:500',
            'volume' => 'sometimes|integer|min:0|max:100',
        ]);

        $config = $miroir->config;
        if ($config) {
            $config->update($data);
        } else {
            $data['boutique_id'] = $miroir->boutique_id;
            $data['miroir_id'] = $miroir->id;
            $config = ConfigMiroir::create($data);
            $miroir->update(['config_id' => $config->id]);
        }

        return response()->json($config);
    }

    private function authorizeBoutique(Request $request, Miroir $miroir): void
    {
        if ($miroir->boutique_id !== $request->attributes->get('boutique_id')) {
            abort(403, 'Accès interdit');
        }
    }
}