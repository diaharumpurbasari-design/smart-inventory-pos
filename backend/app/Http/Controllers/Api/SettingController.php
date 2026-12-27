<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class SettingController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => [
                'app_name' => Setting::get('app_name', 'SMART INVENTORY'),
                'address' => Setting::get('address', 'Jl. Merdeka No. 123, Jakarta'),
                'phone' => Setting::get('phone', '0812-3456-7890'),
                'operating_hours' => Setting::get('operating_hours', '08:00 - 21:00 WIB'),
                'tax_percentage' => (float) Setting::get('tax_percentage', '0'),
                'receipt_footer' => Setting::get('receipt_footer', 'Terima kasih telah berbelanja.'),
                'currency' => Setting::get('currency', 'Rp'),
            ],
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'app_name' => ['required', 'string', 'max:255'],
            'address' => ['nullable', 'string', 'max:500'],
            'phone' => ['nullable', 'string', 'max:50'],
            'operating_hours' => ['nullable', 'string', 'max:100'],
            'tax_percentage' => ['required', 'numeric', 'min:0', 'max:100'],
            'receipt_footer' => ['nullable', 'string', 'max:500'],
            'currency' => ['required', 'string', 'max:10'],
        ]);

        foreach ($validated as $key => $value) {
            Setting::updateOrCreate(['key' => $key], ['value' => (string) ($value ?? '')]);
        }

        ActivityLog::log('Ubah', 'Pengaturan Sistem', 'Memperbarui konfigurasi toko dan pajak', 'SETTINGS');

        return response()->json([
            'success' => true,
            'message' => 'Pengaturan aplikasi berhasil disimpan.',
            'data' => $validated,
        ]);
    }

    public function backupSql()
    {
        $tables = Schema::getTableListing();

        $sql = "-- Backup Database Smart Inventory System\n";
        $sql .= '-- Tanggal: ' . date('Y-m-d H:i:s') . "\n\n";

        foreach ($tables as $table) {
            $rows = DB::table($table)->get();
            if ($rows->isEmpty()) {
                continue;
            }

            $sql .= "-- Data untuk tabel `{$table}` --\n";
            foreach ($rows as $row) {
                $rowArray = (array) $row;
                $fields = implode('`, `', array_keys($rowArray));
                $values = array_map(
                    fn ($value) => is_null($value) ? 'NULL' : "'" . addslashes((string) $value) . "'",
                    array_values($rowArray)
                );
                $sql .= "INSERT INTO `{$table}` (`{$fields}`) VALUES (" . implode(', ', $values) . ");\n";
            }
            $sql .= "\n";
        }

        $fileName = 'backup_db_' . date('Y-m-d_H-i-s') . '.sql';
        ActivityLog::log('Ekspor', 'Pengaturan Sistem', 'Mengunduh backup database SQL', 'BACKUP-DB');

        return response($sql, 200, [
            'Content-Type' => 'text/plain; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$fileName}\"",
        ]);
    }
}
