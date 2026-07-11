import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

function formatRupiah(value) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(value);
}

function ExpenseRow({ expense }) {
    const [open, setOpen] = useState(false);
    const hasBreakdown = expense.items.length > 1 || expense.items[0]?.category !== expense.category;

    return (
        <div className="py-3 text-[14px]">
            <button
                type="button"
                onClick={() => hasBreakdown && setOpen((prev) => !prev)}
                className={`flex w-full items-center justify-between text-left ${hasBreakdown ? 'cursor-pointer' : 'cursor-default'}`}
            >
                <span className="flex items-center gap-1.5 text-body">
                    {hasBreakdown && (
                        <ChevronDown className={`h-3.5 w-3.5 text-faint transition-transform ${open ? 'rotate-180' : ''}`} />
                    )}
                    {expense.category}
                </span>
                <span className="text-ink">{formatRupiah(expense.total)}</span>
            </button>

            {open && hasBreakdown && (
                <div className="mt-2 space-y-1.5 pl-5">
                    {expense.items.map((item) => (
                        <div key={item.category} className="flex justify-between text-[13px] text-mute">
                            <span>{item.category}</span>
                            <span>{formatRupiah(item.total)}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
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
                    Penambahan modal tidak dihitung sebagai pendapatan. Pembelian bahan mentah, pembelian barang jadi,
                    dan biaya produksi tidak dihitung sebagai beban di sini — uang itu jadi nilai persediaan (lihat
                    Neraca Keuangan), dan baru diakui sebagai beban "Harga Pokok Penjualan" saat barangnya terjual.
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
                            {expenses.map((expense) => (
                                <ExpenseRow key={expense.category} expense={expense} />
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
