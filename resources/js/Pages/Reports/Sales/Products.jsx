import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatNumber, formatRupiah } from '@/lib/format';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

export default function Products({ products, totalSell, totalHpp, totalMargin }) {
    return (
        <AuthenticatedLayout
            header={
                <div>
                    <Link
                        href={route('reports.sales.index')}
                        className="mb-2 inline-flex items-center gap-1 text-[13px] text-mute hover:text-ink"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Kembali ke Laporan Penjualan
                    </Link>
                    <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">
                        Laporan Penjualan
                    </p>
                    <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                        Per Produk
                    </h2>
                </div>
            }
        >
            <Head title="Laporan Penjualan — Per Produk" />

            <div className="space-y-6 p-4 sm:p-6 lg:p-8">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <p className="text-[12px] text-mute">Total Penjualan</p>
                        <p className="mt-2 text-[28px] font-semibold leading-[36px] tracking-[-1.12px] text-ink">
                            {formatRupiah(totalSell)}
                        </p>
                    </div>
                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <p className="text-[12px] text-mute">Total HPP</p>
                        <p className="mt-2 text-[28px] font-semibold leading-[36px] tracking-[-1.12px] text-ink">
                            {formatRupiah(totalHpp)}
                        </p>
                    </div>
                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <p className="text-[12px] text-mute">Total Margin</p>
                        <p className="mt-2 text-[28px] font-semibold leading-[36px] tracking-[-1.12px] text-ink">
                            {formatRupiah(totalMargin)}
                        </p>
                    </div>
                </div>

                <div className="overflow-hidden rounded-lg bg-canvas-elevated shadow-card">
                    <table className="min-w-full divide-y divide-hairline text-[14px]">
                        <thead className="bg-hairline-soft text-left text-mute">
                            <tr>
                                <th className="px-4 py-3 font-medium">No</th>
                                <th className="px-4 py-3 font-medium">Produk</th>
                                <th className="px-4 py-3 text-right font-medium">Terjual</th>
                                <th className="px-4 py-3 text-right font-medium">Total Jual</th>
                                <th className="px-4 py-3 text-right font-medium">HPP</th>
                                <th className="px-4 py-3 text-right font-medium">Margin</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline">
                            {products.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-4 py-6 text-center text-mute">
                                        Belum ada penjualan tercatat.
                                    </td>
                                </tr>
                            )}
                            {products.map((p, index) => (
                                <tr key={p.finished_good_id}>
                                    <td className="px-4 py-3 text-mute">{index + 1}</td>
                                    <td className="px-4 py-3 text-ink">{p.finished_good.name}</td>
                                    <td className="px-4 py-3 text-right text-body">
                                        {formatNumber(p.quantity)} {p.finished_good.unit}
                                    </td>
                                    <td className="px-4 py-3 text-right text-ink">{formatRupiah(p.sell_total)}</td>
                                    <td className="px-4 py-3 text-right text-body">{formatRupiah(p.hpp_total)}</td>
                                    <td
                                        className={`px-4 py-3 text-right font-medium ${Number(p.margin_total) < 0 ? 'text-error' : 'text-ink'}`}
                                    >
                                        {formatRupiah(p.margin_total)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
