<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\PaginatesResponse;
use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    use PaginatesResponse;

    private const ALLOWED_SORTS = ['name', 'email', 'created_at'];
    private const ALLOWED_ROLES = ['Super Admin', 'Admin', 'Kasir'];

    public function index(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('search', ''));
        $role = $request->query('role');
        $sort = in_array($request->query('sort'), self::ALLOWED_SORTS, true)
            ? $request->query('sort')
            : 'created_at';
        $dir = $request->query('dir') === 'asc' ? 'asc' : 'desc';

        $users = User::query()
            ->with('roles')
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            })
            ->when($role, fn ($q) => $q->whereHas('roles', fn ($r) => $r->where('name', $role)))
            ->orderBy($sort, $dir)
            ->orderBy('id', $dir)
            ->paginate($this->resolvePerPage($request))
            ->withQueryString();

        return $this->paginatedJson($users, 'Daftar user berhasil diambil.');
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'role' => ['required', Rule::in(self::ALLOWED_ROLES)],
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
        ]);

        $user->assignRole($validated['role']);
        $user->load('roles');

        ActivityLog::log('Buat', 'Manajemen User', "Menambahkan user {$user->name} ({$validated['role']})", 'USER-' . $user->id);

        return response()->json([
            'success' => true,
            'message' => 'User berhasil ditambahkan.',
            'data' => $user,
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $target = User::findOrFail($id);
        $actor = $request->user('api');

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($target->id)],
            'password' => ['nullable', 'string', 'min:8'],
            'role' => ['required', Rule::in(self::ALLOWED_ROLES)],
        ]);

        if ($actor && $actor->id === $target->id && $validated['role'] !== 'Super Admin') {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak dapat menurunkan role akun Anda sendiri.',
            ], 422);
        }

        $target->update([
            'name' => $validated['name'],
            'email' => $validated['email'],
        ]);

        if (! empty($validated['password'])) {
            $target->update(['password' => $validated['password']]);
        }

        $target->syncRoles([$validated['role']]);
        $target->load('roles');

        ActivityLog::log('Ubah', 'Manajemen User', "Memperbarui user {$target->name} ({$validated['role']})", 'USER-' . $target->id);

        return response()->json([
            'success' => true,
            'message' => 'User berhasil diperbarui.',
            'data' => $target,
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $target = User::findOrFail($id);
        $actor = $request->user('api');

        if ($actor && $actor->id === $target->id) {
            return response()->json([
                'success' => false,
                'message' => 'Anda tidak dapat menghapus akun yang sedang digunakan.',
            ], 422);
        }

        if ($target->transactions()->exists() || $target->mutations()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'User tidak dapat dihapus karena sudah memiliki riwayat transaksi atau mutasi stok.',
            ], 422);
        }

        $name = $target->name;
        $target->delete();

        ActivityLog::log('Hapus', 'Manajemen User', "Menghapus user {$name}", 'USER-' . $id);

        return response()->json([
            'success' => true,
            'message' => 'User berhasil dihapus.',
        ]);
    }
}
