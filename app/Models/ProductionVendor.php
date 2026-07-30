<?php

namespace App\Models;

use App\Models\Concerns\BelongsToUser;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProductionVendor extends Model
{
    use BelongsToUser;

    protected $fillable = ['user_id', 'name', 'phone', 'notes'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function productions(): HasMany
    {
        return $this->hasMany(Production::class);
    }

    /**
     * @return array{
     *     total: int, completed: int, in_progress: int, cancelled: int, completion_rate: float,
     *     total_qty_completed: float, avg_qty_per_day: float, total_cost: float,
     *     avg_cost_per_unit: float, avg_lead_time_days: float|null,
     * }
     */
    public function stats(): array
    {
        $productions = $this->productions()->with('items')->withSum('payments', 'amount')->get();
        $completed = $productions->where('status', 'completed');
        $total = $productions->count();

        $totalQtyCompleted = (float) $completed->sum(fn (Production $p) => (float) $p->items->sum('quantity_produced'));
        $distinctDays = $completed->pluck('date')->map(fn ($date) => $date->toDateString())->unique()->count();

        $leadTimes = $completed
            ->filter(fn (Production $p) => $p->completed_at !== null)
            ->map(fn (Production $p) => $p->date->diffInDays($p->completed_at));

        // total nilai / total qty, bukan rata-rata dari rata-rata — batch besar tidak lagi
        // punya bobot yang sama dengan batch kecil
        $completedValue = $completed->sum(fn (Production $p) => (float) $p->material_cost_total + $p->totalPaid());

        return [
            'total' => $total,
            'completed' => $completed->count(),
            'in_progress' => $productions->where('status', 'in_progress')->count(),
            'cancelled' => $productions->where('status', 'cancelled')->count(),
            'completion_rate' => $total > 0 ? round($completed->count() / $total * 100, 1) : 0.0,
            'total_qty_completed' => $totalQtyCompleted,
            'avg_qty_per_day' => $distinctDays > 0 ? round($totalQtyCompleted / $distinctDays, 2) : 0.0,
            'total_cost' => (float) $productions->sum(fn (Production $p) => $p->totalPaid()),
            'avg_cost_per_unit' => $totalQtyCompleted > 0 ? round($completedValue / $totalQtyCompleted, 2) : 0.0,
            'avg_lead_time_days' => $leadTimes->count() > 0 ? round($leadTimes->avg(), 1) : null,
        ];
    }
}
