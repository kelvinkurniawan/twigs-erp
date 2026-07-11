import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatNumber, formatRupiah } from '@/lib/format';
import { Head } from '@inertiajs/react';
import { useState } from 'react';

const TABS = [
    { key: 'raw', label: 'Bahan Mentah' },
    { key: 'finished', label: 'Barang Jadi' },
];

export default function Index({ rawMaterials, finishedGoods, rawMaterialValue, finishedGoodValue }) {
    const [tab, setTab] = useState('raw');

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">
                        Laporan
                    </p>
                    <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                        Laporan Persediaan
                    </h2>
                </div>
            }
        >
            <Head title="Laporan Persediaan" />

            <div className="space-y-6 p-4 sm:p-6 lg:p-8">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <p className="text-[12px] text-mute">Nilai Persediaan Bahan Mentah</p>
                        <p className="mt-2 text-[28px] font-semibold leading-[36px] tracking-[-1.12px] text-ink">
                            {formatRupiah(rawMaterialValue)}
                        </p>
                    </div>
                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <p className="text-[12px] text-mute">Nilai Persediaan Barang Jadi</p>
                        <p className="mt-2 text-[28px] font-semibold leading-[36px] tracking-[-1.12px] text-ink">
                            {formatRupiah(finishedGoodValue)}
                        </p>
                    </div>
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

                    {tab === 'raw' && (
                        <div className="mt-4 overflow-x-auto">
                            <table className="min-w-full divide-y divide-hairline text-[14px]">
                                <thead className="text-left text-mute">
                                    <tr>
                                        <th className="py-2 pr-4 font-medium">Bahan</th>
                                        <th className="py-2 pr-4 text-right font-medium">Stok</th>
                                        <th className="py-2 pr-4 text-right font-medium">HPP Rata-rata</th>
                                        <th className="py-2 text-right font-medium">Nilai</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-hairline">
                                    {rawMaterials.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="py-6 text-center text-mute">
                                                Belum ada bahan mentah.
                                            </td>
                                        </tr>
                                    )}
                                    {rawMaterials.map((m) => (
                                        <tr key={m.id}>
                                            <td className="py-2 pr-4 text-ink">{m.name}</td>
                                            <td className="py-2 pr-4 text-right text-body">
                                                {formatNumber(m.current_stock)} {m.unit}
                                            </td>
                                            <td className="py-2 pr-4 text-right text-body">
                                                {formatRupiah(m.avg_cost)}
                                            </td>
                                            <td className="py-2 text-right font-medium text-ink">
                                                {formatRupiah(m.value)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {tab === 'finished' && (
                        <div className="mt-4 overflow-x-auto">
                            <table className="min-w-full divide-y divide-hairline text-[14px]">
                                <thead className="text-left text-mute">
                                    <tr>
                                        <th className="py-2 pr-4 font-medium">Barang</th>
                                        <th className="py-2 pr-4 text-right font-medium">Stok</th>
                                        <th className="py-2 pr-4 text-right font-medium">HPP Rata-rata</th>
                                        <th className="py-2 text-right font-medium">Nilai</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-hairline">
                                    {finishedGoods.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="py-6 text-center text-mute">
                                                Belum ada barang jadi.
                                            </td>
                                        </tr>
                                    )}
                                    {finishedGoods.map((g) => (
                                        <tr key={g.id}>
                                            <td className="py-2 pr-4">
                                                <span className={g.is_low_stock ? 'text-error' : 'text-ink'}>
                                                    {g.name}
                                                </span>
                                            </td>
                                            <td className="py-2 pr-4 text-right text-body">
                                                {formatNumber(g.current_stock)} {g.unit}
                                            </td>
                                            <td className="py-2 pr-4 text-right text-body">
                                                {formatRupiah(g.avg_cost)}
                                            </td>
                                            <td className="py-2 text-right font-medium text-ink">
                                                {formatRupiah(g.value)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
