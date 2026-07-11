import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatDate, formatMonth, formatNumber, formatRupiah } from '@/lib/format';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

export default function Show({ month, days, totalSales, totalMargin, totalTransactions }) {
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
                        Laporan Penjualan Harian
                    </p>
                    <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                        {formatMonth(month)}
                    </h2>
                </div>
            }
        >
            <Head title={`Penjualan — ${formatMonth(month)}`} />

            <div className="space-y-6 p-4 sm:p-6 lg:p-8">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <p className="text-[12px] text-mute">Total Transaksi</p>
                        <p className="mt-2 text-[28px] font-semibold leading-[36px] tracking-[-1.12px] text-ink">
                            {formatNumber(totalTransactions)}
                        </p>
                    </div>
                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <p className="text-[12px] text-mute">Total Penjualan</p>
                        <p className="mt-2 text-[28px] font-semibold leading-[36px] tracking-[-1.12px] text-ink">
                            {formatRupiah(totalSales)}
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
                                <th className="px-4 py-3 font-medium">Tanggal</th>
                                <th className="px-4 py-3 text-right font-medium">Transaksi</th>
                                <th className="px-4 py-3 text-right font-medium">Total Penjualan</th>
                                <th className="px-4 py-3 text-right font-medium">Margin</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline">
                            {days.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-4 py-6 text-center text-mute">
                                        Belum ada penjualan pada bulan ini.
                                    </td>
                                </tr>
                            )}
                            {days.map((d) => (
                                <tr key={d.date}>
                                    <td className="px-4 py-3 text-ink">{formatDate(d.date)}</td>
                                    <td className="px-4 py-3 text-right text-body">{formatNumber(d.transactions)}</td>
                                    <td className="px-4 py-3 text-right font-medium text-ink">
                                        {formatRupiah(d.total)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-ink">{formatRupiah(d.margin)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
