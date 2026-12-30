<?php

namespace Database\Seeders;

use App\Models\ActivityLog;
use App\Models\Category;
use App\Models\Item;
use App\Models\Mutation;
use App\Models\Setting;
use App\Models\Supplier;
use App\Models\Transaction;
use App\Models\TransactionDetail;
use App\Models\User;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            RolePermissionSeeder::class,
        ]);

        $superAdminRole = Role::firstOrCreate(['name' => 'Super Admin']);
        $adminRole = Role::firstOrCreate(['name' => 'Admin']);
        $kasirRole = Role::firstOrCreate(['name' => 'Kasir']);

        $superAdmin = User::updateOrCreate(
            ['email' => 'superadmin@tes.com'],
            ['name' => 'Dia Harum', 'password' => 'password123']
        );
        $superAdmin->syncRoles([$superAdminRole]);

        $admin = User::updateOrCreate(
            ['email' => 'admin@tes.com'],
            ['name' => 'Ghina Alyana', 'password' => 'password123']
        );
        $admin->syncRoles([$adminRole]);

        $kasir = User::updateOrCreate(
            ['email' => 'kasir@tes.com'],
            ['name' => 'Najla Amalia', 'password' => 'password123']
        );
        $kasir->syncRoles([$kasirRole]);

        $categories = [
            'Alat Tulis' => 'Peralatan tulis kantor dan sekolah',
            'Buku & Kertas' => 'Buku tulis, gambar, dan kertas lipat',
            'Perlengkapan Gambar' => 'Pensil warna, krayon, dan alat ukur',
            'Aksesoris & Lainnya' => 'Lem, gunting, map, dan perlengkapan pelengkap',
        ];

        $catModels = [];
        foreach ($categories as $name => $desc) {
            $catModels[$name] = Category::updateOrCreate(
                ['name' => $name],
                ['description' => $desc]
            );
        }

        $suppliersData = [
            ['PT Alat Tulis Nusantara', '021-5551234', 'sales@atknusantara.co.id', 'Jl. Industri No. 12, Jakarta Barat'],
            ['CV Kertas Jaya Abadi', '021-5555678', 'order@kertasjaya.co.id', 'Jl. Daan Mogot KM 8, Tangerang'],
            ['Toko Grosir Pelangi', '0812-9000-1122', 'grosir@pelangiatk.id', 'Jl. Pasar Baru No. 45, Jakarta Pusat'],
            ['UD Sinar Edukasi', '0813-4567-8899', 'info@sinaredukasi.id', 'Jl. Raya Margonda No. 108, Depok'],
        ];
        $supModels = [];
        foreach ($suppliersData as [$sName, $sPhone, $sEmail, $sAddr]) {
            $supModels[$sName] = Supplier::updateOrCreate(
                ['name' => $sName],
                ['phone' => $sPhone, 'email' => $sEmail, 'address' => $sAddr]
            );
        }
        $supByCategory = [
            'Alat Tulis' => $supModels['PT Alat Tulis Nusantara']->id,
            'Buku & Kertas' => $supModels['CV Kertas Jaya Abadi']->id,
            'Perlengkapan Gambar' => $supModels['Toko Grosir Pelangi']->id,
            'Aksesoris & Lainnya' => $supModels['UD Sinar Edukasi']->id,
        ];

        $itemsData = [
            ['ATK-001', 'Alat Tulis', 'Pensil 2B Faber-Castell', 2500, 18, 5],
            ['ATK-002', 'Alat Tulis', 'Pulpen Hitam Snowman', 3000, 24, 6],
            ['ATK-003', 'Alat Tulis', 'Penghapus Joyko Kecil', 1000, 4, 5],
            ['ATK-004', 'Alat Tulis', 'Rautan Pensil Bulat', 1500, 12, 5],
            ['ATK-005', 'Alat Tulis', 'Penggaris Besi 15cm', 2000, 3, 5],
            ['ATK-006', 'Buku & Kertas', 'Buku Tulis SiDu 38 Lembar', 3500, 32, 8],
            ['ATK-007', 'Buku & Kertas', 'Buku Gambar A4', 4500, 5, 5],
            ['ATK-008', 'Buku & Kertas', 'Sampul Buku Coklat', 1000, 15, 5],
            ['ATK-009', 'Buku & Kertas', 'Sampul Plastik Bening', 1000, 20, 5],
            ['ATK-010', 'Buku & Kertas', 'Kertas Lipat Origami', 3000, 4, 5],
            ['ATK-011', 'Alat Tulis', 'Correction Tape (Tipe-X)', 5000, 3, 5],
            ['ATK-012', 'Alat Tulis', 'Spidol Hitam Boardmarker', 6500, 11, 5],
            ['ATK-013', 'Aksesoris & Lainnya', 'Lem Kertas Stick', 3500, 2, 5],
            ['ATK-014', 'Aksesoris & Lainnya', 'Gunting Kertas Mini', 4500, 9, 5],
            ['ATK-015', 'Aksesoris & Lainnya', 'Map Plastik L', 1500, 25, 5],
            ['ATK-016', 'Perlengkapan Gambar', 'Pensil Warna 12 Kayu', 12500, 6, 4],
            ['ATK-017', 'Perlengkapan Gambar', 'Krayon Hexagonal 12 Warna', 14000, 3, 4],
            ['ATK-018', 'Perlengkapan Gambar', 'Busur Derajat Plastik', 2500, 14, 5],
            ['ATK-019', 'Perlengkapan Gambar', 'Jangka Matematika', 8500, 7, 4],
            ['ATK-020', 'Alat Tulis', 'Stabilo Kuning', 4000, 10, 5],
        ];

        $seededItems = [];
        foreach ($itemsData as [$sku, $catName, $name, $price, $stock, $minStock]) {
            $seededItems[] = Item::updateOrCreate(
                ['sku' => $sku],
                [
                    'category_id' => $catModels[$catName]->id,
                    'supplier_id' => $supByCategory[$catName] ?? null,
                    'name' => $name,
                    'price' => $price,
                    'stock' => $stock,
                    'min_stock' => $minStock,
                ]
            );
        }

        // Pengaturan default toko
        $defaultSettings = [
            'app_name' => 'SMART INVENTORY',
            'address' => 'Jl. Ciledug Raya No. 99, Jakarta Selatan',
            'phone' => '0812-3456-7890',
            'operating_hours' => '08:00 - 21:00 WIB',
            'tax_percentage' => '0',
            'receipt_footer' => 'Terima kasih telah berbelanja.',
            'currency' => 'Rp',
        ];
        foreach ($defaultSettings as $key => $value) {
            Setting::updateOrCreate(['key' => $key], ['value' => $value]);
        }

        // Seed data riwayat mutasi & transaksi 7 hari terakhir (hanya jika masih kosong)
        if (Mutation::count() === 0) {
            for ($d = 6; $d >= 0; $d--) {
                $timestamp = now()->subDays($d)->setTime(10 + ($d % 5), 15);
                $inItem = $seededItems[$d % count($seededItems)];
                $outItem = $seededItems[($d + 3) % count($seededItems)];

                $mIn = Mutation::create([
                    'user_id' => $admin->id,
                    'item_id' => $inItem->id,
                    'type' => Mutation::TYPE_IN,
                    'quantity' => 5 + ($d % 4),
                    'stock_after' => $inItem->stock,
                    'notes' => 'Restock berkala supplier',
                ]);
                $mIn->timestamps = false;
                $mIn->created_at = $timestamp;
                $mIn->updated_at = $timestamp;
                $mIn->save();

                $mOut = Mutation::create([
                    'user_id' => $admin->id,
                    'item_id' => $outItem->id,
                    'type' => Mutation::TYPE_OUT,
                    'quantity' => 2 + ($d % 3),
                    'stock_after' => $outItem->stock,
                    'notes' => 'Penyesuaian stok gudang',
                ]);
                $mOut->timestamps = false;
                $mOut->created_at = $timestamp->copy()->addMinutes(20);
                $mOut->updated_at = $timestamp->copy()->addMinutes(20);
                $mOut->save();
            }
        }

        if (Transaction::count() === 0) {
            for ($d = 5; $d >= 0; $d--) {
                $timestamp = now()->subDays($d)->setTime(14, 30);
                $itemA = $seededItems[$d % 10];
                $itemB = $seededItems[($d + 5) % 10];
                $qtyA = 2;
                $qtyB = 3;
                $total = ($itemA->price * $qtyA) + ($itemB->price * $qtyB);
                $pay = (int) (ceil($total / 10000) * 10000);

                $trx = Transaction::create([
                    'invoice_number' => 'INV-' . $timestamp->format('Ymd') . '-00' . (6 - $d),
                    'user_id' => $kasir->id,
                    'total_amount' => $total,
                    'pay_amount' => $pay,
                    'change_amount' => $pay - $total,
                ]);
                $trx->timestamps = false;
                $trx->created_at = $timestamp;
                $trx->updated_at = $timestamp;
                $trx->save();

                TransactionDetail::create([
                    'transaction_id' => $trx->id,
                    'item_id' => $itemA->id,
                    'quantity' => $qtyA,
                    'price' => $itemA->price,
                    'subtotal' => $itemA->price * $qtyA,
                ]);
                TransactionDetail::create([
                    'transaction_id' => $trx->id,
                    'item_id' => $itemB->id,
                    'quantity' => $qtyB,
                    'price' => $itemB->price,
                    'subtotal' => $itemB->price * $qtyB,
                ]);
            }
        }

        if (ActivityLog::count() === 0) {
            ActivityLog::create([
                'user_id' => $superAdmin->id,
                'reference_no' => 'SYS-INIT',
                'action_type' => 'Buat',
                'transaction_type' => 'Sistem',
                'action' => 'Inisialisasi Data Awal',
                'description' => 'Menyiapkan data master, role, barang, mutasi, dan transaksi contoh.',
                'ip_address' => '127.0.0.1',
            ]);
        }
    }
}
