<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\PaginatesResponse;
use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CategoryController extends Controller
{
    use PaginatesResponse;

    private const ALLOWED_SORTS = ['name', 'items_count', 'created_at'];

    public function index(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('search', ''));
        $sort = in_array($request->query('sort'), self::ALLOWED_SORTS, true)
            ? $request->query('sort')
            : 'created_at';
        $dir = $request->query('dir') === 'asc' ? 'asc' : 'desc';

        $query = Category::query()
            ->withCount('items')
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('name', 'like', "%{$search}%")
                        ->orWhere('description', 'like', "%{$search}%");
                });
            })
            ->orderBy($sort, $dir)
            ->orderBy('id', $dir);

        if ($request->boolean('all')) {
            return response()->json([
                'success' => true,
                'message' => 'Daftar kategori berhasil diambil.',
                'data' => Category::withCount('items')->orderBy('name')->get(),
            ]);
        }

        $categories = $query->paginate($this->resolvePerPage($request))->withQueryString();

        return $this->paginatedJson($categories, 'Daftar kategori berhasil diambil.');
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100', 'unique:categories,name'],
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        $category = Category::create($validated);
        $category->loadCount('items');

        ActivityLog::log('Buat', 'Kategori Barang', "Menambahkan kategori baru: {$category->name}", "CAT-{$category->id}");

        return response()->json([
            'success' => true,
            'message' => 'Kategori berhasil ditambahkan.',
            'data' => $category,
        ], 201);
    }

    public function show(int $id): JsonResponse
    {
        $category = Category::withCount('items')->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $category,
        ]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $category = Category::findOrFail($id);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100', Rule::unique('categories', 'name')->ignore($category->id)],
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        $oldName = $category->name;
        $category->update($validated);
        $category->loadCount('items');

        ActivityLog::log('Ubah', 'Kategori Barang', "Mengubah kategori {$oldName} menjadi {$category->name}", "CAT-{$category->id}");

        return response()->json([
            'success' => true,
            'message' => 'Kategori berhasil diperbarui.',
            'data' => $category,
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $category = Category::findOrFail($id);

        if ($category->items()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Kategori tidak dapat dihapus karena masih memiliki barang.',
            ], 422);
        }

        $name = $category->name;
        $category->delete();

        ActivityLog::log('Hapus', 'Kategori Barang', "Menghapus kategori: {$name}", "CAT-{$id}");

        return response()->json([
            'success' => true,
            'message' => 'Kategori berhasil dihapus.',
        ]);
    }
}
