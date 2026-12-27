<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Item;
use App\Models\Mutation;
use App\Models\Transaction;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => [
                'ringkasan' => $this->ringkasan(),
                'low_stock_items' => $this->lowStockItems(),
                'items_per_category' => $this->itemsPerCategory(),
                'chart_7_days' => $this->chartSevenDays(),
                'recent_transactions' => Transaction::with(['user:id,name', 'details.item:id,name,sku'])
                    ->latest()
                    ->limit(5)
                    ->get(),
            ],
        ]);
    }

    private function ringkasan(): array
    {
        return [
            'total_items' => Item::count(),
            'total_categories' => Category::count(),
            'total_stock' => (int) Item::sum('stock'),
            'inventory_value' => (int) Item::sum(DB::raw('price * stock')),
            'low_stock_count' => Item::whereColumn('stock', '<=', 'min_stock')->count(),
            'total_transactions' => Transaction::count(),
            'total_revenue' => (int) Transaction::sum('total_amount'),
            'total_users' => User::count(),
        ];
    }

    private function lowStockItems()
    {
        return Item::with('category:id,name')
            ->whereColumn('stock', '<=', 'min_stock')
            ->orderBy('stock', 'asc')
            ->orderBy('name', 'asc')
            ->limit(6)
            ->get();
    }

    private function itemsPerCategory()
    {
        return Category::withCount('items')
            ->withSum('items', 'stock')
            ->orderByDesc('items_count')
            ->orderBy('name')
            ->get()
            ->map(fn (Category $cat) => [
                'id' => $cat->id,
                'name' => $cat->name,
                'items_count' => (int) $cat->items_count,
                'total_stock' => (int) ($cat->items_sum_stock ?? 0),
            ]);
    }

    private function chartSevenDays(): array
    {
        $start = now()->subDays(6)->startOfDay();

        $mutations = Mutation::query()
            ->selectRaw('DATE(created_at) as day, type, SUM(quantity) as total')
            ->where('created_at', '>=', $start)
            ->groupBy('day', 'type')
            ->get();

        $sales = Transaction::query()
            ->selectRaw('DATE(created_at) as day, COUNT(*) as trx_count, SUM(total_amount) as revenue')
            ->where('created_at', '>=', $start)
            ->groupBy('day')
            ->get()
            ->keyBy('day');

        $result = [];
        for ($i = 0; $i < 7; $i++) {
            $day = $start->copy()->addDays($i)->toDateString();
            $dayMutations = $mutations->where('day', $day);
            $daySale = $sales->get($day);

            $result[] = [
                'date' => $day,
                'in' => (int) ($dayMutations->firstWhere('type', Mutation::TYPE_IN)?->total ?? 0),
                'out' => (int) ($dayMutations->firstWhere('type', Mutation::TYPE_OUT)?->total ?? 0),
                'transactions' => (int) ($daySale->trx_count ?? 0),
                'revenue' => (int) ($daySale->revenue ?? 0),
            ];
        }

        return $result;
    }
}
