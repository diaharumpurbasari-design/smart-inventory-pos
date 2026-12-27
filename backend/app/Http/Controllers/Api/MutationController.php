<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\PaginatesResponse;
use App\Http\Controllers\Controller;
use App\Models\Mutation;
use App\Services\StockService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class MutationController extends Controller
{
    use PaginatesResponse;

    private const ALLOWED_SORTS = ['type', 'quantity', 'created_at'];

    public function index(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('search', ''));
        $type = $request->query('type');
        $itemId = $request->query('item_id');
        $startDate = $request->query('start_date');
        $endDate = $request->query('end_date');
        $sort = in_array($request->query('sort'), self::ALLOWED_SORTS, true)
            ? $request->query('sort')
            : 'created_at';
        $dir = $request->query('dir') === 'asc' ? 'asc' : 'desc';

        $mutations = Mutation::query()
            ->with(['item:id,sku,name,stock', 'user:id,name'])
            ->when($itemId, fn ($q) => $q->where('item_id', $itemId))
            ->when(in_array($type, [Mutation::TYPE_IN, Mutation::TYPE_OUT], true), fn ($q) => $q->where('type', $type))
            ->when($startDate, fn ($q) => $q->whereDate('created_at', '>=', $startDate))
            ->when($endDate, fn ($q) => $q->whereDate('created_at', '<=', $endDate))
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('notes', 'like', "%{$search}%")
                        ->orWhereHas('item', function ($itemQ) use ($search) {
                            $itemQ->where('name', 'like', "%{$search}%")
                                ->orWhere('sku', 'like', "%{$search}%");
                        });
                });
            })
            ->orderBy($sort, $dir)
            ->orderBy('id', $dir)
            ->paginate($this->resolvePerPage($request))
            ->withQueryString();

        return $this->paginatedJson($mutations, 'Riwayat mutasi stok berhasil diambil.');
    }

    public function store(Request $request, StockService $stockService): JsonResponse
    {
        $validated = $request->validate([
            'item_id' => ['required', 'integer', 'exists:items,id'],
            'type' => ['required', Rule::in([Mutation::TYPE_IN, Mutation::TYPE_OUT])],
            'quantity' => ['required', 'integer', 'min:1', 'max:100000'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);

        $mutation = $stockService->recordMutation(
            itemId: (int) $validated['item_id'],
            type: $validated['type'],
            quantity: (int) $validated['quantity'],
            user: $request->user('api'),
            notes: $validated['notes'] ?? null,
        );

        $mutation->load(['item:id,sku,name,stock', 'user:id,name']);

        return response()->json([
            'success' => true,
            'message' => 'Mutasi stok berhasil dicatat.',
            'data' => $mutation,
        ], 201);
    }
}
