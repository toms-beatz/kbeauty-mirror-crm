<?php

namespace App\Http\Controllers\Api\Crm;

use App\Http\Controllers\Controller;
use App\Models\BoutiqueUser;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BoutiqueUserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $boutiqueId = $request->attributes->get('boutique_id');

        $users = BoutiqueUser::where('boutique_id', $boutiqueId)
            ->with('user:id,name,email')
            ->get();

        return response()->json($users);
    }

    public function store(Request $request): JsonResponse
    {
        $boutiqueId = $request->attributes->get('boutique_id');

        $data = $request->validate([
            'email' => 'required|email',
            'role' => 'required|in:gerant,collaborateur',
        ]);

        $user = User::where('email', $data['email'])->first();

        if (!$user) {
            return response()->json(['message' => 'Utilisateur non trouvé'], 404);
        }

        $existing = BoutiqueUser::where('boutique_id', $boutiqueId)
            ->where('user_id', $user->id)
            ->first();

        if ($existing) {
            return response()->json(['message' => 'Utilisateur déjà associé'], 409);
        }

        $pivot = BoutiqueUser::create([
            'boutique_id' => $boutiqueId,
            'user_id' => $user->id,
            'role' => $data['role'],
        ]);

        return response()->json($pivot->load('user:id,name,email'), 201);
    }

    public function show(Request $request, BoutiqueUser $boutiqueUser): JsonResponse
    {
        $this->authorizeBoutique($request, $boutiqueUser);
        return response()->json($boutiqueUser->load('user:id,name,email'));
    }

    public function update(Request $request, BoutiqueUser $boutiqueUser): JsonResponse
    {
        $this->authorizeBoutique($request, $boutiqueUser);

        $data = $request->validate([
            'role' => 'required|in:gerant,collaborateur',
        ]);

        $boutiqueUser->update($data);
        return response()->json($boutiqueUser);
    }

    public function destroy(Request $request, BoutiqueUser $boutiqueUser): JsonResponse
    {
        $this->authorizeBoutique($request, $boutiqueUser);
        $boutiqueUser->delete();
        return response()->json(null, 204);
    }

    private function authorizeBoutique(Request $request, BoutiqueUser $boutiqueUser): void
    {
        if ($boutiqueUser->boutique_id !== $request->attributes->get('boutique_id')) {
            abort(403, 'Accès interdit');
        }
    }
}