<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreSalesChannelRequest;
use App\Models\SalesChannel;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class SalesChannelController extends Controller
{
    /**
     * ponytail: lazy-seed instead of a registration hook — new users get
     * the 3 defaults the first time they open this page, no setup step.
     */
    private const DEFAULT_CHANNELS = ['Langsung', 'Shopee', 'Tokopedia'];

    public function index()
    {
        $user = Auth::user();

        if ($user->salesChannels()->count() === 0) {
            foreach (self::DEFAULT_CHANNELS as $name) {
                $user->salesChannels()->create(['name' => $name]);
            }
        }

        return Inertia::render('SalesChannel/Index', [
            'salesChannels' => $user->salesChannels()->orderBy('name')->get(),
        ]);
    }

    public function store(StoreSalesChannelRequest $request)
    {
        Auth::user()->salesChannels()->create($request->validated());

        return redirect()->route('sales-channels.index');
    }

    public function update(StoreSalesChannelRequest $request, SalesChannel $salesChannel)
    {
        $salesChannel->update($request->validated());

        return redirect()->route('sales-channels.index');
    }

    public function destroy(SalesChannel $salesChannel)
    {
        abort_if($salesChannel->sales()->exists(), 422, 'Kanal penjualan ini sudah punya transaksi, tidak bisa dihapus.');

        $salesChannel->delete();

        return redirect()->route('sales-channels.index');
    }
}
