import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

function formatRupiah(value) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(value);
}

export default function Index({ revenue, expenses, totalRevenue, totalExpenses, netProfit }) {
    return (
        <AuthenticatedLayout
            header={
                <div>
                    <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">
                        Keuangan
                    </p>
                    <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                        Laporan Laba Rugi
                    </h2>
                </div>
            }
        >
            <Head title="Laporan Laba Rugi" />

            <div className="p-4 sm:p-6 lg:p-8">
                <p className="mb-6 text-[14px] text-mute">
                    Dihitung dari transaksi Operasional dan Lain-lain (basis kas). Penambahan modal tidak dihitung
                    sebagai pendapatan.
                </p>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <h3 className="text-[20px] font-semibold leading-[28px] tracking-[-0.4px] text-ink">
                            Pendapatan
                        </h3>

                        <div className="mt-4 divide-y divide-hairline">
                            {revenue.length === 0 && (
                                <p className="py-3 text-[14px] text-mute">Belum ada pendapatan tercatat.</p>
                            )}
                            {revenue.map((item) => (
                                <div key={item.category} className="flex justify-between py-3 text-[14px]">
                                    <span className="text-body">{item.category}</span>
                                    <span className="text-ink">{formatRupiah(item.total)}</span>
                                </div>
                            ))}
                        </div>

                        <div className="mt-2 flex justify-between border-t border-ink pt-4 text-[16px] font-semibold text-ink">
                            <span>Total Pendapatan</span>
                            <span>{formatRupiah(totalRevenue)}</span>
                        </div>
                    </div>

                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <h3 className="text-[20px] font-semibold leading-[28px] tracking-[-0.4px] text-ink">
                            Beban
                        </h3>

                        <div className="mt-4 divide-y divide-hairline">
                            {expenses.length === 0 && (
                                <p className="py-3 text-[14px] text-mute">Belum ada beban tercatat.</p>
                            )}
                            {expenses.map((item) => (
                                <div key={item.category} className="flex justify-between py-3 text-[14px]">
                                    <span className="text-body">{item.category}</span>
                                    <span className="text-ink">{formatRupiah(item.total)}</span>
                                </div>
                            ))}
                        </div>

                        <div className="mt-2 flex justify-between border-t border-ink pt-4 text-[16px] font-semibold text-ink">
                            <span>Total Beban</span>
                            <span>{formatRupiah(totalExpenses)}</span>
                        </div>
                    </div>
                </div>

                <div className="mt-6 rounded-lg bg-canvas-elevated p-6 shadow-card">
                    <div className="flex justify-between text-[20px] font-semibold text-ink">
                        <span>{netProfit >= 0 ? 'Laba Bersih' : 'Rugi Bersih'}</span>
                        <span className={netProfit >= 0 ? 'text-link' : 'text-error'}>
                            {formatRupiah(Math.abs(netProfit))}
                        </span>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
