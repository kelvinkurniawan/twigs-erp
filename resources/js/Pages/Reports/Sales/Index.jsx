import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatMonth, formatNumber, formatRupiah } from '@/lib/format';
import { Head, Link, router } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';

export default function Index({ months }) {
    const totalSales = months.reduce((sum, m) => sum + Number(m.total), 0);
    const totalMargin = months.reduce((sum, m) => sum + Number(m.margin), 0);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">
                            Laporan
                        </p>
                        <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                            Laporan Penjualan
                        </h2>
                    </div>
                    <Link
                        href={route('reports.sales.products')}
                        className="inline-flex h-9 items-center rounded-md bg-canvas-elevated px-4 text-[14px] font-medium text-ink shadow-border hover:bg-hairline-soft"
                    >
                        Per Produk
                    </Link>
                </div>
            }
        >
            <Head title="Laporan Penjualan" />

            <div className="space-y-6 p-4 sm:p-6 lg:p-8">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <p className="text-[12px] text-mute">Total Penjualan (semua bulan)</p>
                        <p className="mt-2 text-[28px] font-semibold leading-[36px] tracking-[-1.12px] text-ink">
                            {formatRupiah(totalSales)}
                        </p>
                    </div>
                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <p className="text-[12px] text-mute">Total Margin (semua bulan)</p>
                        <p className="mt-2 text-[28px] font-semibold leading-[36px] tracking-[-1.12px] text-ink">
                            {formatRupiah(totalMargin)}
                        </p>
                    </div>
                </div>

                <div className="overflow-hidden rounded-lg bg-canvas-elevated shadow-card">
                    <table className="min-w-full divide-y divide-hairline text-[14px]">
                        <thead className="bg-hairline-soft text-left text-mute">
                            <tr>
                                <th className="px-4 py-3 font-medium">Bulan</th>
                                <th className="px-4 py-3 text-right font-medium">Transaksi</th>
                                <th className="px-4 py-3 text-right font-medium">Total Penjualan</th>
                                <th className="px-4 py-3 text-right font-medium">Margin</th>
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline">
                            {months.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-4 py-6 text-center text-mute">
                                        Belum ada penjualan tercatat.
                                    </td>
                                </tr>
                            )}
                            {months.map((m) => (
                                <tr
                                    key={m.month}
                                    onClick={() => router.visit(route('reports.sales.show', m.month))}
                                    className="cursor-pointer hover:bg-hairline-soft"
                                >
                                    <td className="px-4 py-3 text-ink">{formatMonth(m.month)}</td>
                                    <td className="px-4 py-3 text-right text-body">{formatNumber(m.transactions)}</td>
                                    <td className="px-4 py-3 text-right font-medium text-ink">
                                        {formatRupiah(m.total)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-ink">{formatRupiah(m.margin)}</td>
                                    <td className="px-4 py-3 text-right">
                                        <ChevronRight className="ml-auto h-4 w-4 text-faint" />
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
