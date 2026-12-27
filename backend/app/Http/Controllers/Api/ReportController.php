<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Api\Concerns\PaginatesResponse;
use App\Http\Controllers\Controller;
use App\Models\Transaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    use PaginatesResponse;

    private const ALLOWED_SORTS = ['invoice_number', 'total_amount', 'created_at'];

    private function buildQuery(Request $request)
    {
        $startDate = $request->query('start_date');
        $endDate = $request->query('end_date');
        $search = trim((string) $request->query('search', ''));
        $sort = in_array($request->query('sort'), self::ALLOWED_SORTS, true)
            ? $request->query('sort')
            : 'created_at';
        $dir = $request->query('dir') === 'asc' ? 'asc' : 'desc';

        return Transaction::query()
            ->with(['user:id,name', 'details.item:id,sku,name'])
            ->when($startDate, fn ($q) => $q->whereDate('created_at', '>=', $startDate))
            ->when($endDate, fn ($q) => $q->whereDate('created_at', '<=', $endDate))
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('invoice_number', 'like', "%{$search}%")
                        ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$search}%"));
                });
            })
            ->orderBy($sort, $dir)
            ->orderBy('id', $dir);
    }

    public function index(Request $request): JsonResponse
    {
        $query = $this->buildQuery($request);

        $totalRevenue = (int) (clone $query)->sum('total_amount');
        $totalTransactions = (clone $query)->count();
        $transactions = $query->paginate($this->resolvePerPage($request))->withQueryString();

        return $this->paginatedJson($transactions, 'Laporan penjualan berhasil diambil.', [
            'summary' => [
                'total_revenue' => $totalRevenue,
                'total_transactions' => $totalTransactions,
            ],
        ]);
    }

    public function exportCsv(Request $request)
    {
        $transactions = $this->buildQuery($request)->get();
        $filename = 'Laporan_Penjualan_' . date('Ymd_His') . '.csv';

        return response()->stream(function () use ($transactions) {
            $file = fopen('php://output', 'w');
            fputs($file, "\xEF\xBB\xBF");
            fputcsv($file, ['No', 'Tanggal', 'No. Invoice', 'Kasir', 'Total Item', 'Total Tagihan', 'Dibayar', 'Kembalian']);

            $grandTotal = 0;
            $grandItems = 0;

            foreach ($transactions as $index => $trx) {
                $itemCount = $trx->details->sum('quantity');
                $grandTotal += $trx->total_amount;
                $grandItems += $itemCount;

                fputcsv($file, [
                    $index + 1,
                    $trx->created_at?->format('d/m/Y H:i'),
                    $trx->invoice_number,
                    $trx->user->name ?? '-',
                    $itemCount,
                    $trx->total_amount,
                    $trx->pay_amount,
                    $trx->change_amount,
                ]);
            }

            fputcsv($file, []);
            fputcsv($file, ['TOTAL', '', '', '', $grandItems, $grandTotal, '', '']);
            fclose($file);
        }, 200, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ]);
    }
}
