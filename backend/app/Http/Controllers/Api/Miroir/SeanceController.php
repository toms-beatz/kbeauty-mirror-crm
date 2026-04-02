<?php

namespace App\Http\Controllers\Api\Miroir;

use App\Http\Controllers\Controller;
use App\Jobs\CheckQrAndNotifyJob;
use App\Models\Consentement;
use App\Models\Seance;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class SeanceController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $miroir = $request->user();

        $data = $request->validate([
            'cliente_id' => 'required|uuid|exists:clientes,id',
            'consentement_id' => 'required|uuid|exists:consentements,id',
        ]);

        $consentement = Consentement::find($data['consentement_id']);
        if (!$consentement || $consentement->date_revocation) {
            return response()->json(['message' => 'Consentement invalide ou révoqué'], 422);
        }

        $seance = Seance::create([
            'boutique_id' => $miroir->boutique_id,
            'miroir_id' => $miroir->id,
            'cliente_id' => $data['cliente_id'],
            'consentement_id' => $data['consentement_id'],
            'date_debut' => now(),
        ]);

        return response()->json($seance, 201);
    }

    public function update(Request $request, Seance $seance): JsonResponse
    {
        $miroir = $request->user();
        if ($seance->miroir_id !== $miroir->id) {
            return response()->json(['message' => 'Accès interdit'], 403);
        }

        $data = $request->validate([
            'note_seance' => 'nullable|string',
        ]);

        $seance->update($data);

        return response()->json($seance);
    }

    public function fin(Request $request, Seance $seance): JsonResponse
    {
        $miroir = $request->user();
        if ($seance->miroir_id !== $miroir->id) {
            return response()->json(['message' => 'Accès interdit'], 403);
        }

        $seance->update(['date_fin' => now()]);

        // Webhook n8n
        $webhookUrl = config('services.n8n.webhook_seance_fin');
        if ($webhookUrl) {
            Http::timeout(5)->post($webhookUrl, [
                'seance_id' => $seance->id,
                'boutique_id' => $seance->boutique_id,
                'cliente_id' => $seance->cliente_id,
            ]);
        }

        // Check QR après 1 min (1h en prod)
        CheckQrAndNotifyJob::dispatch($seance->id)
            ->delay(now()->addMinute());

        return response()->json($seance->load('photos'));
    }
}
