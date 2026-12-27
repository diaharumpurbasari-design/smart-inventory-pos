<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Item;
use App\Models\Setting;
use App\Models\Transaction;
use App\Models\TransactionDetail;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TransactionController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1'],
            'items.*.id' => ['required', 'integer', 'exists:items,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
            'pay_amount' => ['required', 'integer', 'min:0'],
        ]);

        $taxPercentage = (float) Setting::get('tax_percentage', 0);
        $currency = (string) Setting::get('currency', 'Rp');
        $user = $request->user('api');

        $transaction = DB::transaction(function () use ($validated, $taxPercentage, $currency, $user) {
            $subtotal = 0;
            $lockedItems = [];

            foreach ($validated['items'] as $entry) {
                $itemId = (int) $entry['id'];
                $qty = (int) $entry['quantity'];

                if (isset($lockedItems[$itemId])) {
                    $lockedItems[$itemId]['qty'] += $qty;
                } else {
                    $item = Item::lockForUpdate()->findOrFail($itemId);
                    $lockedItems[$itemId] = [
                        'model' => $item,
                        'qty' => $qty,
                    ];
                }
            }

            foreach ($lockedItems as $row) {
                /** @var Item $item */
                $item = $row['model'];
                $qty = $row['qty'];

                if ($qty > $item->stock) {
                    throw ValidationException::withMessages([
                        'items' => ["Stok {$item->name} tidak mencukupi (tersedia {$item->stock})."],
                    ]);
                }

                $subtotal += $item->price * $qty;
            }

            $taxAmount = (int) round(($subtotal * $taxPercentage) / 100);
            $totalAmount = $subtotal + $taxAmount;
            $payAmount = (int) $validated['pay_amount'];

            if ($payAmount < $totalAmount) {
                throw ValidationException::withMessages([
                    'pay_amount' => ["Nominal bayar kurang dari total tagihan ({$currency} " . number_format($totalAmount, 0, ',', '.') . ').'],
                ]);
            }

            $invoiceNumber = 'INV-' . now()->format('YmdHis') . '-' . random_int(100, 999);
            $changeAmount = $payAmount - $totalAmount;

            $transaction = Transaction::create([
                'invoice_number' => $invoiceNumber,
                'user_id' => $user->id,
                'total_amount' => $totalAmount,
                'pay_amount' => $payAmount,
                'change_amount' => $changeAmount,
            ]);

            foreach ($lockedItems as $row) {
                /** @var Item $item */
                $item = $row['model'];
                $qty = $row['qty'];

                TransactionDetail::create([
                    'transaction_id' => $transaction->id,
                    'item_id' => $item->id,
                    'quantity' => $qty,
                    'price' => $item->price,
                    'subtotal' => $item->price * $qty,
                ]);

                $item->decrement('stock', $qty);
            }

            ActivityLog::log(
                'Buat',
                'Faktur Penjualan',
                "Memproses transaksi {$transaction->invoice_number} senilai {$currency} " . number_format($totalAmount, 0, ',', '.'),
                $transaction->invoice_number
            );

            return $transaction;
        });

        $transaction->load(['user:id,name', 'details.item:id,sku,name']);

        return response()->json([
            'success' => true,
            'message' => "Transaksi {$transaction->invoice_number} berhasil diproses.",
            'data' => $transaction,
        ], 201);
    }

    public function show(int $id): JsonResponse
    {
        $transaction = Transaction::with(['user:id,name', 'details.item:id,sku,name'])->findOrFail($id);

        return response()->json([
            'success' => true,
            'data' => $transaction,
        ]);
    }
}
