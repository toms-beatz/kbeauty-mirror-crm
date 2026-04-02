<?php

namespace App\Http\Controllers\Api\Miroir;

use App\Http\Controllers\Controller;
use App\Models\Cliente;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ClienteController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $miroir = $request->user();
        $query = Cliente::where('boutique_id', $miroir->boutique_id);

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('nom', 'ilike', "%{$search}%")
                    ->orWhere('prenom', 'ilike', "%{$search}%")
                    ->orWhere('email', 'ilike', "%{$search}%")
                    ->orWhere('telephone', 'ilike', "%{$search}%");
            });
        }

        return response()->json($query->orderBy('nom')->get());
    }

    public function store(Request $request): JsonResponse
    {
        $miroir = $request->user();

        $data = $request->validate([
            'prenom' => 'required|string|max:100',
            'nom' => 'required|string|max:100',
            'email' => 'required|email|max:255',
            'telephone' => 'nullable|string|max:20',
            'date_de_naissance' => 'nullable|date',
            'sexe' => 'nullable|in:F,M,Non précisé',
        ]);

        $data['boutique_id'] = $miroir->boutique_id;
        $cliente = Cliente::create($data);

        return response()->json($cliente, 201);
    }
}
