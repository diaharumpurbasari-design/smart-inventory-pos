<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\PaginatesResponse;
use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Supplier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SupplierController extends Controller
{
    use PaginatesResponse;

    private const ALLOWED_SORTS = ['name', 'email', 'items_count', 'created_at'];

    public function index(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('search', ''));
        $sort = in_array($request->query('sort'), self::ALLOWED_SORTS, true)
            ? $request->query('sort')
            : 'created_at';
        $dir = $request->query('dir') === 'asc' ? 'asc' : 'desc';

        if ($request->boolean('all')) {
            return response()->json([
                'success' => true,
                'message' => 'Daftar supplier berhasil diambil.',
                'data' => Supplier::withCount('items')->orderBy('name')->get(),
            ]);
        }

        $query = Supplier::query()
            ->withCount('items')
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('name', 'like', "%{$search}%")
                        ->orWhere('phone', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('address', 'like', "%{$search}%");
                });
            })
            ->orderBy($sort, $dir)
            ->orderBy('id', $dir);

        $suppliers = $query->paginate($this->resolvePerPage($request))->withQueryString();

        return $this->paginatedJson($suppliers, 'Daftar supplier berhasil diambil.');
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150', 'unique:suppliers,name'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:150'],
            'address' => ['nullable', 'string', 'max:500'],
        ]);

        $supplier = Supplier::create($validated);
        $supplier->loadCount('items');

        ActivityLog::log('Buat', 'Supplier', "Menambahkan supplier baru: {$supplier->name}", "SUP-{$supplier->id}");

        return response()->json([
            'success' => true,
            'message' => 'Supplier berhasil ditambahkan.',
            'data' => $supplier,
        ], 201);
    }

    public function show(int $id): JsonResponse
    {
        $supplier = Supplier::withCount('items')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $supplier,
        ]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $supplier = Supplier::findOrFail($id);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150', Rule::unique('suppliers', 'name')->ignore($supplier->id)],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:150'],
            'address' => ['nullable', 'string', 'max:500'],
        ]);

        $oldName = $supplier->name;
        $supplier->update($validated);
        $supplier->loadCount('items');

        ActivityLog::log('Ubah', 'Supplier', "Mengubah data supplier {$oldName} menjadi {$supplier->name}", "SUP-{$supplier->id}");

        return response()->json([
            'success' => true,
            'message' => 'Supplier berhasil diperbarui.',
            'data' => $supplier,
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $supplier = Supplier::findOrFail($id);

        if ($supplier->items()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Supplier tidak dapat dihapus karena masih digunakan oleh data barang.',
            ], 422);
        }

        $name = $supplier->name;
        $supplier->delete();

        ActivityLog::log('Hapus', 'Supplier', "Menghapus supplier: {$name}", "SUP-{$id}");

        return response()->json([
            'success' => true,
            'message' => 'Supplier berhasil dihapus.',
        ]);
    }
}
