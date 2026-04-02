<?php

namespace App\Http\Controllers\Api\Miroir;

use App\Http\Controllers\Controller;
use App\Models\Consentement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ConsentementController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $miroir = $request->user();

        $data = $request->validate([
            'cliente_id' => 'required|uuid|exists:clientes,id',
            'texte_consent' => 'required|string',
        ]);

        $data['boutique_id'] = $miroir->boutique_id;
        $data['date_consentement'] = now();

        $consentement = Consentement::create($data);

        return response()->json($consentement, 201);
    }
}