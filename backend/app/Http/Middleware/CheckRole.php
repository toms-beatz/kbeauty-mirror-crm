<?php

namespace App\Http\Middleware;

use App\Models\BoutiqueUser;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (in_array('super-admin', $roles) && $user->is_admin) {
            return $next($request);
        }

        $boutiqueId = $request->header('X-Boutique-Id');

        if (!$boutiqueId) {
            return response()->json(['message' => 'En-tête X-Boutique-Id requis'], 400);
        }

        $pivot = BoutiqueUser::where('user_id', $user->id)
            ->where('boutique_id', $boutiqueId)
            ->first();

        if (!$pivot || !in_array($pivot->role, $roles)) {
            return response()->json(['message' => 'Accès interdit'], 403);
        }

        $request->attributes->set('boutique_id', $boutiqueId);

        return $next($request);
    }
}