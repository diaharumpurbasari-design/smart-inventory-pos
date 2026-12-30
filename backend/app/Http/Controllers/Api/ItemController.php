<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\PaginatesResponse;
use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Category;
use App\Models\Item;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ItemController extends Controller
{
    use PaginatesResponse;

    private const ALLOWED_SORTS = ['sku', 'name', 'category', 'price', 'stock', 'min_stock', 'created_at'];

    public function index(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('search', ''));
        $categoryId = $request->query('category_id');
        $supplierId = $request->query('supplier_id');
        $lowStock = $request->boolean('low_stock');
        $inStockOnly = $request->boolean('in_stock');
        $sort = in_array($request->query('sort'), self::ALLOWED_SORTS, true)
            ? $request->query('sort')
            : 'created_at';
        $dir = $request->query('dir') === 'asc' ? 'asc' : 'desc';

        $query = Item::query()
            ->with(['category:id,name', 'supplier:id,name'])
            ->when($categoryId, fn ($q) => $q->where('category_id', $categoryId))
            ->when($supplierId, fn ($q) => $q->where('supplier_id', $supplierId))
            ->when($lowStock, fn ($q) => $q->whereColumn('stock', '<=', 'min_stock'))
            ->when($inStockOnly, fn ($q) => $q->where('stock', '>', 0))
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('name', 'like', "%{$search}%")
                        ->orWhere('sku', 'like', "%{$search}%");
                });
            })
            ->when($sort === 'category', function ($q) use ($dir) {
                $q->orderBy(
                    Category::select('name')->whereColumn('categories.id', 'items.category_id'),
                    $dir
                )->orderBy('name');
            }, fn ($q) => $q->orderBy($sort, $dir))
            ->orderBy('id', $dir);

        if ($request->boolean('all')) {
            return response()->json([
                'success' => true,
                'message' => 'Daftar barang berhasil diambil.',
                'data' => $query->get(),
            ]);
        }

        $items = $query->paginate($this->resolvePerPage($request))->withQueryString();

        return $this->paginatedJson($items, 'Daftar barang berhasil diambil.');
    }

    public function show(int $id): JsonResponse
    {
        $item = Item::with([
            'category:id,name',
            'supplier:id,name',
            'mutations' => fn ($q) => $q->with('user:id,name')->latest()->limit(15),
        ])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $item,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'supplier_id' => ['nullable', 'integer', 'exists:suppliers,id'],
            'sku' => ['nullable', 'string', 'max:50', 'unique:items,sku'],
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'price' => ['required', 'integer', 'min:0'],
            'stock' => ['required', 'integer', 'min:0'],
            'min_stock' => ['nullable', 'integer', 'min:0'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        if (empty($validated['sku'])) {
            $validated['sku'] = 'SKU-' . strtoupper(substr(uniqid(), -6));
        }
        $validated['min_stock'] = $validated['min_stock'] ?? 5;

        if ($request->hasFile('photo')) {
            $validated['photo'] = $request->file('photo')->store('items', 'public');
        }

        $item = Item::create($validated)->load(['category:id,name', 'supplier:id,name']);

        ActivityLog::log('Buat', 'Daftar Barang', "Menambahkan barang {$item->name} (stok awal {$item->stock})", $item->sku);

        return response()->json([
            'success' => true,
            'message' => 'Barang berhasil ditambahkan.',
            'data' => $item,
        ], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $item = Item::findOrFail($id);

        // Stok tidak diubah langsung dari form barang; perubahan stok dicatat lewat Mutasi Stok atau Kasir.
        $validated = $request->validate([
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'supplier_id' => ['nullable', 'integer', 'exists:suppliers,id'],
            'sku' => ['required', 'string', 'max:50', Rule::unique('items', 'sku')->ignore($item->id)],
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:1000'],
            'price' => ['required', 'integer', 'min:0'],
            'min_stock' => ['nullable', 'integer', 'min:0'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'remove_photo' => ['nullable', 'boolean'],
        ]);

        unset($validated['remove_photo']);

        if ($request->hasFile('photo') || $request->boolean('remove_photo')) {
            $item->deletePhotoFile();
            $validated['photo'] = $request->hasFile('photo')
                ? $request->file('photo')->store('items', 'public')
                : null;
        }

        $item->update($validated);
        $item->load(['category:id,name', 'supplier:id,name']);

        ActivityLog::log('Ubah', 'Daftar Barang', "Memperbarui data barang {$item->name}", $item->sku);

        return response()->json([
            'success' => true,
            'message' => 'Barang berhasil diperbarui.',
            'data' => $item,
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $item = Item::findOrFail($id);

        if ($item->mutations()->exists() || $item->transactionDetails()->exists()) {
            return response()->json([
                'success' => false,
                'message' => 'Barang tidak dapat dihapus karena sudah memiliki riwayat mutasi atau transaksi.',
            ], 422);
        }

        $name = $item->name;
        $sku = $item->sku;
        $item->deletePhotoFile();
        $item->delete();

        ActivityLog::log('Hapus', 'Daftar Barang', "Menghapus barang {$name}", $sku);

        return response()->json([
            'success' => true,
            'message' => 'Barang berhasil dihapus.',
        ]);
    }

    public function exportCsv()
    {
        $fileName = 'data_barang_' . date('Y-m-d_H-i-s') . '.csv';
        $items = Item::with('category:id,name')->orderBy('name')->get();

        ActivityLog::log('Ekspor', 'Daftar Barang', 'Mengekspor data barang ke CSV', 'EXP-ITEM');

        return response()->stream(function () use ($items) {
            $file = fopen('php://output', 'w');
            fputs($file, "\xEF\xBB\xBF");
            fputcsv($file, ['SKU', 'Nama Barang', 'Kategori', 'Harga', 'Stok', 'Stok Minimum']);

            foreach ($items as $item) {
                fputcsv($file, [
                    $item->sku,
                    $item->name,
                    $item->category->name ?? '-',
                    $item->price,
                    $item->stock,
                    $item->min_stock,
                ]);
            }

            fclose($file);
        }, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$fileName}\"",
        ]);
    }

    public function importCsv(Request $request): JsonResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'mimes:csv,txt', 'max:2048'],
        ]);

        $handle = fopen($request->file('file')->getRealPath(), 'r');
        $bom = fread($handle, 3);
        if ($bom !== "\xEF\xBB\xBF") {
            rewind($handle);
        }

        $header = fgetcsv($handle, 1000, ',');
        $delimiter = ',';
        if ($header && count($header) === 1 && str_contains($header[0], ';')) {
            rewind($handle);
            if (fread($handle, 3) !== "\xEF\xBB\xBF") {
                rewind($handle);
            }
            $header = fgetcsv($handle, 1000, ';');
            $delimiter = ';';
        }

        if (! $header) {
            fclose($handle);
            return response()->json([
                'success' => false,
                'message' => 'File CSV kosong atau format header tidak valid.',
            ], 422);
        }

        $headerLower = array_map(fn ($h) => strtolower(trim((string) $h)), $header);
        $skuIdx = array_search('sku', $headerLower);
        $nameIdx = array_search('nama barang', $headerLower) ?: array_search('nama', $headerLower) ?: array_search('name', $headerLower);
        $catIdx = array_search('kategori', $headerLower) ?: array_search('category', $headerLower);
        $priceIdx = array_search('harga', $headerLower) ?: array_search('price', $headerLower);
        $stockIdx = array_search('stok', $headerLower) ?: array_search('stock', $headerLower);

        $skuIdx = $skuIdx === false ? 0 : $skuIdx;
        $nameIdx = $nameIdx === false ? 1 : $nameIdx;
        $catIdx = $catIdx === false ? 2 : $catIdx;

        $imported = 0;
        while (($row = fgetcsv($handle, 1000, $delimiter)) !== false) {
            if (count($row) < 2) {
                continue;
            }
            $sku = trim((string) ($row[$skuIdx] ?? ''));
            $name = trim((string) ($row[$nameIdx] ?? ''));
            $catName = trim((string) ($row[$catIdx] ?? 'Umum')) ?: 'Umum';
            if ($name === '') {
                continue;
            }

            $category = Category::firstOrCreate(['name' => $catName]);
            $price = $priceIdx !== false ? max(0, (int) preg_replace('/[^0-9]/', '', (string) ($row[$priceIdx] ?? 0))) : 0;
            $stock = $stockIdx !== false ? max(0, (int) preg_replace('/[^0-9]/', '', (string) ($row[$stockIdx] ?? 0))) : 0;

            if ($sku === '') {
                $sku = 'SKU-' . strtoupper(substr(uniqid(), -6));
            }

            Item::updateOrCreate(
                ['sku' => $sku],
                [
                    'category_id' => $category->id,
                    'name' => $name,
                    'price' => $price,
                    'stock' => $stock,
                ]
            );
            $imported++;
        }

        fclose($handle);

        ActivityLog::log('Impor', 'Daftar Barang', "Mengimpor {$imported} data barang dari CSV", 'IMP-ITEM');

        return response()->json([
            'success' => true,
            'message' => "{$imported} data barang berhasil diimpor.",
            'imported' => $imported,
        ]);
    }
}
