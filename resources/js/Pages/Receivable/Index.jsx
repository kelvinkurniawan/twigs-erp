import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import TextInput from '@/Components/TextInput';
import { formatDate, formatRupiah } from '@/lib/format';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';

export default function Index({ customers, totalOutstanding }) {
    const [search, setSearch] = useState('');

    const filtered = customers.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">
                        Penjualan
                    </p>
                    <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                        Piutang Pelanggan
                    </h2>
                </div>
            }
        >
            <Head title="Piutang Pelanggan" />

            <div className="space-y-4 p-4 sm:p-6 lg:p-8">
                <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                    <p className="text-[12px] text-mute">Total Piutang Beredar</p>
                    <p className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                        {formatRupiah(totalOutstanding)}
                    </p>
                    <p className="mt-1 text-[12px] leading-[18px] text-mute">
                        Uang yang masih di tangan pelanggan. Angka ini juga muncul sebagai aset di Neraca.
                    </p>
                </div>

                <TextInput
                    type="text"
                    placeholder="Cari pelanggan..."
                    className="w-full sm:w-64"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                {filtered.length === 0 && (
                    <div className="rounded-lg bg-canvas-elevated p-6 text-center text-[14px] text-mute shadow-card">
                        {customers.length === 0
                            ? 'Tidak ada piutang. Semua penjualan sudah lunas.'
                            : 'Tidak ada hasil.'}
                    </div>
                )}

                {filtered.map((customer) => (
                    <div key={customer.name} className="overflow-hidden rounded-lg bg-canvas-elevated shadow-card">
                        <div className="flex items-center justify-between px-4 py-3">
                            <div>
                                <p className="text-[15px] font-medium text-ink">{customer.name}</p>
                                {customer.phone && <p className="text-[12px] text-mute">{customer.phone}</p>}
                            </div>
                            <p className="text-[16px] font-semibold text-ink">
                                {formatRupiah(customer.outstanding)}
                            </p>
                        </div>

                        <table className="min-w-full divide-y divide-hairline border-t border-hairline text-[14px]">
                            <thead className="bg-hairline-soft text-left text-mute">
                                <tr>
                                    <th className="px-4 py-2 font-medium">Tanggal</th>
                                    <th className="px-4 py-2 font-medium">Kanal</th>
                                    <th className="px-4 py-2 text-right font-medium">Nilai</th>
                                    <th className="px-4 py-2 text-right font-medium">Dibayar</th>
                                    <th className="px-4 py-2 text-right font-medium">Sisa</th>
                                    <th className="px-4 py-2 text-right font-medium">Umur</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-hairline">
                                {customer.sales.map((sale) => (
                                    <tr
                                        key={sale.id}
                                        onClick={() => router.visit(route('sales.show', sale.id))}
                                        className="cursor-pointer hover:bg-hairline-soft"
                                    >
                                        <td className="px-4 py-2 text-ink">{formatDate(sale.date)}</td>
                                        <td className="px-4 py-2 text-body">{sale.channel}</td>
                                        <td className="px-4 py-2 text-right text-body">{formatRupiah(sale.total)}</td>
                                        <td className="px-4 py-2 text-right text-body">{formatRupiah(sale.paid)}</td>
                                        <td className="px-4 py-2 text-right font-medium text-ink">
                                            {formatRupiah(sale.outstanding)}
                                        </td>
                                        <td className="px-4 py-2 text-right text-mute">{sale.age_days} hari</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ))}
            </div>
        </AuthenticatedLayout>
    );
}
