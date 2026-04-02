<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Miroir;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MiroirAuthController extends Controller
{
    public function auth(Request $request): JsonResponse
    {
        $request->validate([
            'adresse_mac' => 'required|string',
            'token_device' => 'required|string',
        ]);

        $miroir = Miroir::where('adresse_mac', $request->adresse_mac)
            ->where('token_device', $request->token_device)
            ->first();

        if (!$miroir) {
            return response()->json(['message' => 'Miroir non reconnu'], 401);
        }

        $miroir->update([
            'en_ligne' => true,
            'derniere_activite' => now(),
        ]);

        $miroir->tokens()->delete();
        $token = $miroir->createToken('miroir', ['miroir'], now()->addDay())->plainTextToken;

        return response()->json([
            'token' => $token,
            'miroir' => $miroir->load('config'),
            'boutique_id' => $miroir->boutique_id,
        ]);
    }
}