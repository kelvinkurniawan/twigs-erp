import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatDate, formatNumber, formatRupiah } from '@/lib/format';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ImageOff } from 'lucide-react';
import { useState } from 'react';

const TABS = [
    { key: 'ledger', label: 'Buku Besar Persediaan' },
    { key: 'cost', label: 'Riwayat HPP' },
];

export default function Show({ finishedGood, stockLedger, costHistory, channelRecommendations }) {
    const [tab, setTab] = useState('ledger');
    const margin = finishedGood.sell_price !== null ? finishedGood.sell_price - finishedGood.avg_cost : null;

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <Link
                        href={route('finished-goods.index')}
                        className="mb-2 inline-flex items-center gap-1 text-[13px] text-mute hover:text-ink"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Kembali ke Barang Jadi
                    </Link>
                    <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">
                        Detail Produk
                    </p>
                    <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                        {finishedGood.name}
                    </h2>
                </div>
            }
        >
            <Head title={`Barang Jadi — ${finishedGood.name}`} />

            <div className="grid grid-cols-1 gap-4 p-4 sm:p-6 lg:grid-cols-3 lg:p-8">
                <div className="space-y-4 lg:col-span-2">
                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <div className="flex items-start gap-4">
                            {finishedGood.photo_url ? (
                                <img
                                    src={finishedGood.photo_url}
                                    alt=""
                                    className="h-20 w-20 flex-shrink-0 rounded-md object-cover shadow-border"
                                />
                            ) : (
                                <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-md bg-hairline-soft text-faint">
                                    <ImageOff className="h-8 w-8" />
                                </div>
                            )}

                            <dl className="grid flex-1 grid-cols-2 gap-4 text-[14px] sm:grid-cols-3">
                                <div>
                                    <dt className="text-mute">SKU</dt>
                                    <dd className="mt-1 text-ink">{finishedGood.sku || '-'}</dd>
                                </div>
                                <div>
                                    <dt className="text-mute">Barcode</dt>
                                    <dd className="mt-1 text-ink">{finishedGood.barcode || '-'}</dd>
                                </div>
                                <div>
                                    <dt className="text-mute">Kategori</dt>
                                    <dd className="mt-1 text-ink">
                                        {finishedGood.product_category?.name || '-'}
                                        {finishedGood.product_category && (
                                            <span className="ml-1 text-mute">
                                                (bobot {formatNumber(finishedGood.product_category.weight)})
                                            </span>
                                        )}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-mute">Satuan</dt>
                                    <dd className="mt-1 text-ink">{finishedGood.unit}</dd>
                                </div>
                                <div>
                                    <dt className="text-mute">Status</dt>
                                    <dd className="mt-1 text-ink">{finishedGood.is_active ? 'Aktif' : 'Nonaktif'}</dd>
                                </div>
                                <div>
                                    <dt className="text-mute">Stok Minimum</dt>
                                    <dd className="mt-1 text-ink">
                                        {finishedGood.min_stock !== null
                                            ? `${formatNumber(finishedGood.min_stock)} ${finishedGood.unit}`
                                            : '-'}
                                    </dd>
                                </div>
                            </dl>
                        </div>

                        {finishedGood.notes && (
                            <div className="mt-4 border-t border-hairline pt-4 text-[14px]">
                                <p className="text-mute">Keterangan</p>
                                <p className="mt-1 text-ink">{finishedGood.notes}</p>
                            </div>
                        )}
                    </div>

                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <div className="flex gap-1 border-b border-hairline">
                            {TABS.map((t) => (
                                <button
                                    key={t.key}
                                    type="button"
                                    onClick={() => setTab(t.key)}
                                    className={`-mb-px border-b-2 px-3 py-2 text-[13px] font-medium ${
                                        tab === t.key
                                            ? 'border-ink text-ink'
                                            : 'border-transparent text-mute hover:text-ink'
                                    }`}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>

                        {tab === 'ledger' && (
                            stockLedger.length === 0 ? (
                                <p className="mt-4 text-[14px] text-mute">Belum ada mutasi stok untuk barang ini.</p>
                            ) : (
                                <div className="mt-4 overflow-x-auto">
                                    <table className="min-w-full divide-y divide-hairline text-[14px]">
                                        <thead className="text-left text-mute">
                                            <tr>
                                                <th className="py-2 pr-4 font-medium">Tanggal</th>
                                                <th className="py-2 pr-4 font-medium">Sumber</th>
                                                <th className="py-2 pr-4 font-medium">Tipe</th>
                                                <th className="py-2 pr-4 text-right font-medium">Jumlah</th>
                                                <th className="py-2 text-right font-medium">Saldo Stok</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-hairline">
                                            {stockLedger.map((event, index) => (
                                                <tr key={index}>
                                                    <td className="py-2 pr-4 text-ink">{formatDate(event.date)}</td>
                                                    <td className="py-2 pr-4 text-body">{event.source}</td>
                                                    <td className="py-2 pr-4">
                                                        <span
                                                            className={
                                                                event.type === 'in'
                                                                    ? 'text-ink'
                                                                    : 'text-error'
                                                            }
                                                        >
                                                            {event.type === 'in' ? 'Masuk' : 'Keluar'}
                                                        </span>
                                                    </td>
                                                    <td className={`py-2 pr-4 text-right ${event.type === 'in' ? 'text-ink' : 'text-error'}`}>
                                                        {event.type === 'in' ? '+' : '-'}
                                                        {formatNumber(event.quantity)} {finishedGood.unit}
                                                    </td>
                                                    <td className="py-2 text-right font-medium text-ink">
                                                        {formatNumber(event.running_stock)} {finishedGood.unit}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )
                        )}

                        {tab === 'cost' && (
                            costHistory.length === 0 ? (
                                <p className="mt-4 text-[14px] text-mute">
                                    Belum ada riwayat pembelian atau produksi untuk barang ini.
                                </p>
                            ) : (
                                <div className="mt-4 overflow-x-auto">
                                    <table className="min-w-full divide-y divide-hairline text-[14px]">
                                        <thead className="text-left text-mute">
                                            <tr>
                                                <th className="py-2 pr-4 font-medium">Tanggal</th>
                                                <th className="py-2 pr-4 font-medium">Sumber</th>
                                                <th className="py-2 pr-4 text-right font-medium">Jumlah Masuk</th>
                                                <th className="py-2 pr-4 text-right font-medium">Harga Satuan</th>
                                                <th className="py-2 text-right font-medium">HPP Berjalan</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-hairline">
                                            {costHistory.map((event, index) => (
                                                <tr key={index}>
                                                    <td className="py-2 pr-4 text-ink">{formatDate(event.date)}</td>
                                                    <td className="py-2 pr-4 text-body">{event.source}</td>
                                                    <td className="py-2 pr-4 text-right text-ink">
                                                        {formatNumber(event.quantity)} {finishedGood.unit}
                                                    </td>
                                                    <td className="py-2 pr-4 text-right text-body">
                                                        {formatRupiah(event.unit_cost)}
                                                    </td>
                                                    <td className="py-2 text-right font-medium text-ink">
                                                        {formatRupiah(event.avg_cost_after)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )
                        )}
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <p className="font-mono text-[11px] font-medium uppercase tracking-normal text-faint">
                            Stok & Harga
                        </p>
                        <dl className="mt-3 space-y-3 text-[14px]">
                            <div className="flex items-center justify-between">
                                <dt className="text-mute">Stok Saat Ini</dt>
                                <dd className={finishedGood.is_low_stock ? 'font-medium text-error' : 'font-medium text-ink'}>
                                    {formatNumber(finishedGood.current_stock)} {finishedGood.unit}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between">
                                <dt className="text-mute">HPP Rata-rata</dt>
                                <dd className="font-medium text-ink">{formatRupiah(finishedGood.avg_cost)}</dd>
                            </div>
                            <div className="flex items-center justify-between">
                                <dt className="text-mute">Harga Jual Default</dt>
                                <dd className="font-medium text-ink">
                                    {finishedGood.sell_price !== null ? formatRupiah(finishedGood.sell_price) : '-'}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between border-t border-hairline pt-3">
                                <dt className="text-mute">Margin per Unit</dt>
                                <dd className={`font-medium ${margin !== null && margin < 0 ? 'text-error' : 'text-ink'}`}>
                                    {margin !== null ? formatRupiah(margin) : '-'}
                                </dd>
                            </div>
                        </dl>
                    </div>

                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <p className="font-mono text-[11px] font-medium uppercase tracking-normal text-faint">
                            Rekomendasi Harga per Kanal
                        </p>

                        {finishedGood.sell_price === null ? (
                            <p className="mt-3 text-[14px] text-mute">
                                Set harga jual default barang ini dulu supaya rekomendasi harga per kanal bisa dihitung.
                            </p>
                        ) : channelRecommendations.length === 0 ? (
                            <p className="mt-3 text-[14px] text-mute">Belum ada kanal penjualan.</p>
                        ) : (
                            <div className="mt-3 divide-y divide-hairline">
                                {channelRecommendations.map((channel) => (
                                    <div key={channel.id} className="py-3 text-[14px]">
                                        <div className="flex items-center justify-between">
                                            <p className="text-ink">{channel.name}</p>
                                            <p className="text-mute">
                                                {channel.fee_percentage > 0 ? `Potongan ${channel.fee_percentage}%` : 'Tanpa potongan'}
                                            </p>
                                        </div>
                                        <p className="mt-1 font-medium text-ink">
                                            {channel.recommended_price !== null
                                                ? formatRupiah(channel.recommended_price)
                                                : 'Tidak bisa dihitung'}
                                        </p>
                                    </div>
                                ))}
                                <p className="pt-3 text-[12px] text-mute">
                                    Harga ini dihitung agar setelah dipotong biaya kanal, margin per unit tetap sama
                                    dengan harga jual default.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
