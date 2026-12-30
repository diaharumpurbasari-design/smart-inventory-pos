<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Item;
use App\Models\Setting;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use PHPOpenSourceSaver\JWTAuth\Facades\JWTAuth;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class InventoryApiTest extends TestCase
{
    use RefreshDatabase;

    private User $superAdmin;
    private User $admin;
    private User $kasir;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);

        $this->superAdmin = User::create([
            'name' => 'Super Admin Test',
            'email' => 'super@test.com',
            'password' => 'password123',
        ]);
        $this->superAdmin->assignRole(Role::findByName('Super Admin', 'web'));

        $this->admin = User::create([
            'name' => 'Admin Test',
            'email' => 'admin@test.com',
            'password' => 'password123',
        ]);
        $this->admin->assignRole(Role::findByName('Admin', 'web'));

        $this->kasir = User::create([
            'name' => 'Kasir Test',
            'email' => 'kasir@test.com',
            'password' => 'password123',
        ]);
        $this->kasir->assignRole(Role::findByName('Kasir', 'web'));
    }

    private function apiRequest(string $method, string $uri, string $token, array $data = [])
    {
        Auth::guard('api')->forgetUser();
        Auth::guard('api')->unsetToken();
        $this->app['auth']->forgetGuards();

        return $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->json($method, $uri, $data);
    }

    private function fakePng(string $filename = 'test.png'): UploadedFile
    {
        // Minimal valid 1x1 PNG binary (does not require ext-gd)
        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');
        return UploadedFile::fake()->createWithContent($filename, $png);
    }

    private function loginAs(string $email): string
    {
        Auth::guard('api')->forgetUser();
        Auth::guard('api')->unsetToken();
        $this->app['auth']->forgetGuards();

        $response = $this->postJson('/api/auth/login', [
            'email' => $email,
            'password' => 'password123',
        ]);
        $response->assertOk()->assertJsonPath('success', true);

        return $response->json('access_token');
    }

    public function test_unauthenticated_access_is_rejected_with_401(): void
    {
        $this->getJson('/api/items')->assertUnauthorized();
        $this->getJson('/api/dashboard')->assertUnauthorized();
    }

    public function test_login_invalid_credentials_and_logout_blacklist_token(): void
    {
        $this->postJson('/api/auth/login', [
            'email' => 'super@test.com',
            'password' => 'wrong-password',
        ])->assertUnauthorized();

        $token = $this->loginAs('super@test.com');

        $this->apiRequest('GET', '/api/auth/me', $token)
            ->assertOk()
            ->assertJsonPath('user.email', 'super@test.com')
            ->assertJsonPath('user.role', 'Super Admin');

        $this->apiRequest('POST', '/api/auth/logout', $token)
            ->assertOk();

        $this->apiRequest('GET', '/api/auth/me', $token)
            ->assertUnauthorized();
    }

    public function test_role_based_authorization_enforced(): void
    {
        $kasirToken = $this->loginAs('kasir@test.com');
        $adminToken = $this->loginAs('admin@test.com');
        $category = Category::create(['name' => 'ATK']);

        // Kasir boleh lihat barang & dashboard, ditolak kelola barang/kategori/user
        $this->apiRequest('GET', '/api/items', $kasirToken)->assertOk();
        $this->apiRequest('GET', '/api/dashboard', $kasirToken)->assertOk();
        $this->apiRequest('POST', '/api/categories', $kasirToken, ['name' => 'Baru'])->assertForbidden();
        $this->apiRequest('POST', '/api/items', $kasirToken, [
            'category_id' => $category->id,
            'name' => 'Pulpen',
            'price' => 2000,
            'stock' => 10,
        ])->assertForbidden();
        $this->apiRequest('GET', '/api/users', $kasirToken)->assertForbidden();

        // Admin boleh kelola barang & laporan, ditolak akses users & settings update
        $this->apiRequest('POST', '/api/categories', $adminToken, ['name' => 'Kertas'])->assertCreated();
        $this->apiRequest('GET', '/api/reports', $adminToken)->assertOk();
        $this->apiRequest('GET', '/api/users', $adminToken)->assertForbidden();
        $this->apiRequest('PUT', '/api/settings', $adminToken, [
            'app_name' => 'Test',
            'tax_percentage' => 0,
            'currency' => 'Rp',
        ])->assertForbidden();
    }

    public function test_item_crud_search_filter_sort_pagination_and_photo_upload(): void
    {
        Storage::fake('public');
        $token = $this->loginAs('admin@test.com');
        $cat1 = Category::create(['name' => 'Alat Tulis']);
        $cat2 = Category::create(['name' => 'Buku']);

        $this->app['auth']->forgetGuards();
        $createRes = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->post('/api/items', [
            'category_id' => $cat1->id,
            'sku' => 'TST-001',
            'name' => 'Pulpen Gel Hitam',
            'price' => 3500,
            'stock' => 12,
            'min_stock' => 5,
            'photo' => $this->fakePng('pulpen.png'),
        ]);

        $createRes->assertCreated()->assertJsonPath('data.sku', 'TST-001');
        $itemId = $createRes->json('data.id');
        $oldPhoto = $createRes->json('data.photo');
        Storage::disk('public')->assertExists($oldPhoto);

        Item::create([
            'category_id' => $cat2->id,
            'sku' => 'TST-002',
            'name' => 'Buku Catatan A5',
            'price' => 12000,
            'stock' => 2,
            'min_stock' => 5,
        ]);

        // Search, filter kategori, filter stok menipis, sort, pagination
        $this->apiRequest('GET', '/api/items?search=Pulpen', $token)
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('meta.total', 1);

        $this->apiRequest('GET', '/api/items?low_stock=1', $token)
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.sku', 'TST-002');

        $this->apiRequest('GET', '/api/items?sort=price&dir=desc&per_page=1', $token)
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.sku', 'TST-002')
            ->assertJsonPath('meta.last_page', 2);

        // Update & hapus foto via method spoofing
        $this->app['auth']->forgetGuards();
        $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'Accept' => 'application/json',
        ])->post("/api/items/{$itemId}", [
            '_method' => 'PUT',
            'category_id' => $cat1->id,
            'sku' => 'TST-001',
            'name' => 'Pulpen Gel Hitam Updated',
            'price' => 4000,
            'remove_photo' => '1',
        ])->assertOk()->assertJsonPath('data.photo_url', null);

        Storage::disk('public')->assertMissing($oldPhoto);
    }

    public function test_stock_mutation_and_pos_checkout_enforce_stock_and_audit(): void
    {
        $adminToken = $this->loginAs('admin@test.com');
        $kasirToken = $this->loginAs('kasir@test.com');

        Setting::updateOrCreate(['key' => 'tax_percentage'], ['value' => '10']);
        $cat = Category::create(['name' => 'Umum']);
        $item = Item::create([
            'category_id' => $cat->id,
            'sku' => 'POS-01',
            'name' => 'Spidol Papan',
            'price' => 10000,
            'stock' => 5,
            'min_stock' => 2,
        ]);

        // Mutasi keluar melebihi stok ditolak (422)
        $this->apiRequest('POST', '/api/mutations', $adminToken, [
            'item_id' => $item->id,
            'type' => 'out',
            'quantity' => 99,
        ])->assertUnprocessable()->assertJsonValidationErrors('quantity');

        // Mutasi masuk +5 -> stok menjadi 10
        $this->apiRequest('POST', '/api/mutations', $adminToken, [
            'item_id' => $item->id,
            'type' => 'in',
            'quantity' => 5,
            'notes' => 'Restock test',
        ])->assertCreated()->assertJsonPath('data.stock_after', 10);

        // Kasir checkout 2 unit @10.000 = 20.000 + PPN 10% = 22.000
        $this->apiRequest('POST', '/api/transactions', $kasirToken, [
            'items' => [['id' => $item->id, 'quantity' => 2]],
            'pay_amount' => 20000,
        ])->assertUnprocessable()->assertJsonValidationErrors('pay_amount');

        $this->apiRequest('POST', '/api/transactions', $kasirToken, [
            'items' => [['id' => $item->id, 'quantity' => 2]],
            'pay_amount' => 25000,
        ])->assertCreated()
            ->assertJsonPath('data.total_amount', 22000)
            ->assertJsonPath('data.change_amount', 3000);

        $this->assertSame(8, $item->fresh()->stock);

        // Barang yang sudah punya transaksi tidak boleh dihapus
        $this->apiRequest('DELETE', "/api/items/{$item->id}", $adminToken)
            ->assertUnprocessable();

        // User kasir yang sudah punya transaksi tidak boleh dihapus agar riwayat tetap utuh
        $superToken = $this->loginAs('super@test.com');
        $this->apiRequest('DELETE', "/api/users/{$this->kasir->id}", $superToken)
            ->assertUnprocessable();

        // Dashboard endpoint mengembalikan ringkasan & data grafik 7 hari
        $this->apiRequest('GET', '/api/dashboard', $kasirToken)
            ->assertOk()
            ->assertJsonPath('data.ringkasan.total_transactions', 1)
            ->assertJsonCount(7, 'data.chart_7_days');
    }

    public function test_supplier_crud_delete_guard_and_rbac(): void
    {
        $adminToken = $this->loginAs('admin@test.com');
        $kasirToken = $this->loginAs('kasir@test.com');
        $cat = Category::create(['name' => 'Kertas']);

        // Kasir ditolak membuat supplier (403)
        $this->apiRequest('POST', '/api/suppliers', $kasirToken, [
            'name' => 'PT Uji Coba',
        ])->assertForbidden();

        // Admin membuat supplier baru (201)
        $createRes = $this->apiRequest('POST', '/api/suppliers', $adminToken, [
            'name' => 'PT Pemasok Uji',
            'phone' => '021-999999',
            'email' => 'uji@pemasok.id',
            'address' => 'Jakarta',
        ])->assertCreated()->assertJsonPath('data.name', 'PT Pemasok Uji');
        $supplierId = $createRes->json('data.id');

        // Admin mengubah supplier (200)
        $this->apiRequest('PUT', "/api/suppliers/{$supplierId}", $adminToken, [
            'name' => 'PT Pemasok Updated',
            'phone' => '021-888888',
        ])->assertOk()->assertJsonPath('data.name', 'PT Pemasok Updated');

        // Hubungkan barang ke supplier -> hapus supplier wajib ditolak (422)
        $item = Item::create([
            'category_id' => $cat->id,
            'supplier_id' => $supplierId,
            'sku' => 'SUP-01',
            'name' => 'Kertas A4',
            'price' => 45000,
            'stock' => 10,
        ]);
        $this->apiRequest('DELETE', "/api/suppliers/{$supplierId}", $adminToken)
            ->assertUnprocessable();

        // Hapus barang dulu -> supplier bisa dihapus (200)
        $item->delete();
        $this->apiRequest('DELETE', "/api/suppliers/{$supplierId}", $adminToken)
            ->assertOk();
    }
}
