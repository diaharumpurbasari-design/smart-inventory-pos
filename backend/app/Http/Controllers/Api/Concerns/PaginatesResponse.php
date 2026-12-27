<?php

namespace App\Http\Controllers\Api\Concerns;

use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

trait PaginatesResponse
{
    protected function resolvePerPage(Request $request, int $default = 10): int
    {
        return min(max((int) $request->query('per_page', $default), 1), 100);
    }

    protected function paginatedJson(LengthAwarePaginator $paginator, string $message = 'Data berhasil diambil', array $extra = []): JsonResponse
    {
        return response()->json(array_merge([
            'success' => true,
            'message' => $message,
            'data' => $paginator->items(),
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
                'from' => $paginator->firstItem(),
                'to' => $paginator->lastItem(),
            ],
        ], $extra));
    }
}
