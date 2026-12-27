<?php

namespace App\Services;

use App\Models\ActivityLog;
use App\Models\Item;
use App\Models\Mutation;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class StockService
{
    /**
     * Mencatat mutasi stok secara atomik dengan row locking.
     */
    public function recordMutation(
        int $itemId,
        string $type,
        int $quantity,
        ?User $user = null,
        ?string $notes = null,
        bool $writeLog = true,
    ): Mutation {
        return DB::transaction(function () use ($itemId, $type, $quantity, $user, $notes, $writeLog) {
            $item = Item::lockForUpdate()->findOrFail($itemId);

            if ($type === Mutation::TYPE_OUT && $quantity > $item->stock) {
                throw ValidationException::withMessages([
                    'quantity' => "Stok tidak mencukupi. Stok {$item->name} saat ini {$item->stock}.",
                ]);
            }

            $item->stock += $type === Mutation::TYPE_IN ? $quantity : -$quantity;
            $item->save();

            $mutation = Mutation::create([
                'user_id' => $user?->id,
                'item_id' => $item->id,
                'type' => $type,
                'quantity' => $quantity,
                'stock_after' => $item->stock,
                'notes' => $notes,
            ]);

            if ($writeLog) {
                $actionType = $type === Mutation::TYPE_IN ? 'Buat' : 'Ubah';
                $label = $type === Mutation::TYPE_IN ? 'Barang Masuk' : 'Barang Keluar';
                $sign = $type === Mutation::TYPE_IN ? '+' : '-';
                ActivityLog::log(
                    $actionType,
                    'Mutasi Stok',
                    "{$label}: {$item->name} ({$sign}{$quantity} unit, sisa {$item->stock})",
                    'MUT-' . $mutation->id
                );
            }

            return $mutation;
        });
    }
}
