<?php

namespace App\Jobs;

use App\Models\Seance;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class CheckQrAndNotifyJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    public function __construct(
        public string $seanceId,
    ) {}

    public function handle(): void
    {
        $seance = Seance::with(['cliente:id,prenom,nom,email', 'boutique:id,nom'])
            ->find($this->seanceId);

        if (! $seance) {
            Log::warning("CheckQrAndNotify: séance {$this->seanceId} introuvable");
            return;
        }

        if ($seance->qr_scanne_at !== null) {
            Log::info("CheckQrAndNotify: séance {$this->seanceId} — QR déjà scanné, skip");
            return;
        }

        $webhookUrl = config('services.nocodeur.webhook_url');

        if (! $webhookUrl) {
            Log::warning('CheckQrAndNotify: NOCODEUR_WEBHOOK_URL non configuré');
            return;
        }

        $payload = [
            'seance_id'    => $seance->id,
            'date_seance'  => $seance->date_debut?->toIso8601String(),
            'boutique'     => $seance->boutique?->nom,
            'rapport_pdf'  => $seance->rapport_pdf_path,
            'rapport_url'  => $seance->rapport_url,
            'prenom'       => $seance->cliente?->prenom,
            'nom'          => $seance->cliente?->nom,
            'email'        => $seance->cliente?->email,
        ];

        Log::info("CheckQrAndNotify: envoi webhook pour séance {$this->seanceId}", $payload);

        Http::timeout(15)->post($webhookUrl, $payload);

        $seance->update(['email_envoye' => true]);
    }
}
