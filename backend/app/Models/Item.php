<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class Item extends Model
{
    use HasFactory;

    protected $fillable = [
        'category_id',
        'supplier_id',
        'sku',
        'name',
        'photo',
        'description',
        'stock',
        'min_stock',
        'price',
    ];

    protected $appends = [
        'photo_url',
        'is_low_stock',
    ];

    protected function casts(): array
    {
        return [
            'stock' => 'integer',
            'min_stock' => 'integer',
            'price' => 'integer',
        ];
    }

    protected function photoUrl(): Attribute
    {
        return Attribute::get(function () {
            if (!$this->photo) {
                return null;
            }
            $relative = 'storage/' . ltrim($this->photo, '/');
            if (app()->runningInConsole() || !request()) {
                return Storage::disk('public')->url($this->photo);
            }
            return url($relative);
        });
    }

    protected function isLowStock(): Attribute
    {
        return Attribute::get(
            fn () => $this->stock <= ($this->min_stock ?? 5)
        );
    }

    public function deletePhotoFile(): void
    {
        if ($this->photo) {
            Storage::disk('public')->delete($this->photo);
        }
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function supplier(): BelongsTo
    {
        return $this->belongsTo(Supplier::class);
    }

    public function mutations(): HasMany
    {
        return $this->hasMany(Mutation::class);
    }

    public function transactionDetails(): HasMany
    {
        return $this->hasMany(TransactionDetail::class);
    }
}
