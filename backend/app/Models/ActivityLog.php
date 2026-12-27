<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

class ActivityLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'reference_no',
        'action_type',
        'transaction_type',
        'action',
        'description',
        'ip_address',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public static function log(string $actionType, string $transactionType, string $description, ?string $referenceNo = null): self
    {
        $userId = Auth::guard('api')->id() ?? Auth::id();

        return static::create([
            'user_id'          => $userId,
            'reference_no'     => $referenceNo,
            'action_type'      => $actionType,
            'transaction_type' => $transactionType,
            'action'           => $actionType . ' ' . $transactionType,
            'description'      => $description,
            'ip_address'       => request()?->ip(),
        ]);
    }
}
