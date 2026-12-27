<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\PaginatesResponse;
use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ActivityLogController extends Controller
{
    use PaginatesResponse;

    public function index(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('search', ''));
        $actionType = $request->query('action_type');
        $userId = $request->query('user_id');
        $startDate = $request->query('start_date');
        $endDate = $request->query('end_date');

        $query = ActivityLog::query()
            ->with('user:id,name')
            ->when($startDate, fn ($q) => $q->whereDate('created_at', '>=', $startDate))
            ->when($endDate, fn ($q) => $q->whereDate('created_at', '<=', $endDate))
            ->when($userId, fn ($q) => $q->where('user_id', $userId))
            ->when($actionType, fn ($q) => $q->where('action_type', $actionType))
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('action', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%")
                        ->orWhere('reference_no', 'like', "%{$search}%")
                        ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$search}%"));
                });
            })
            ->latest('id');

        $summary = [
            'total' => (clone $query)->count(),
            'create' => (clone $query)->where('action_type', 'Buat')->count(),
            'update' => (clone $query)->where('action_type', 'Ubah')->count(),
            'delete' => (clone $query)->where('action_type', 'Hapus')->count(),
        ];

        $logs = $query->paginate($this->resolvePerPage($request))->withQueryString();

        return $this->paginatedJson($logs, 'Log aktivitas berhasil diambil.', [
            'summary' => $summary,
            'users' => User::select('id', 'name')->orderBy('name')->get(),
        ]);
    }
}
