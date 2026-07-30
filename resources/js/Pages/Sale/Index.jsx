import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import IconButton from '@/Components/IconButton';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { formatDate, formatNumber, formatRupiah } from '@/lib/format';
import { Head, Link, router } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';

function itemsSummary(sale) {
    return sale.items
        .map((item) => `${formatNumber(item.quantity)} ${item.finished_good.unit} ${item.finished_good.name}`)
        .join(', ');
}

export default function Index({ sales }) {
    const [search, setSearch] = useState('');

    const destroy = (id) => {
        if (confirm('Hapus transaksi penjualan ini?')) {
            router.delete(route('sales.destroy', id));
        }
    };

    const totalSales = sales.reduce((sum, s) => sum + Number(s.sell_total), 0);
    const totalMargin = sales.reduce((sum, s) => sum + Number(s.margin_total), 0);

    const filtered = sales.filter((s) =>
        [itemsSummary(s), s.sales_channel.name, s.customer?.name].join(' ').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">
                            Penjualan
                        </p>
                        <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                            Penjualan
                        </h2>
                    </div>
                    <Link href={route('sales.create')}>
                        <PrimaryButton type="button">Catat Penjualan</PrimaryButton>
                    </Link>
                </div>
            }
        >
            <Head title="Penjualan" />

            <div className="space-y-4 p-4 sm:p-6 lg:p-8">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <p className="text-[12px] text-mute">Total Penjualan</p>
                        <p className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                            {formatRupiah(totalSales)}
                        </p>
                    </div>
                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <p className="text-[12px] text-mute">Total Margin</p>
                        <p className={`mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] ${totalMargin < 0 ? 'text-error' : 'text-ink'}`}>
                            {formatRupiah(totalMargin)}
                        </p>
                    </div>
                </div>

                <TextInput
                    type="text"
                    placeholder="Cari penjualan..."
                    className="w-full sm:w-64"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <div className="overflow-hidden rounded-lg bg-canvas-elevated shadow-card">
                    <table className="min-w-full divide-y divide-hairline text-[14px]">
                        <thead className="bg-hairline-soft text-left text-mute">
                            <tr>
                                <th className="px-4 py-3 font-medium">No</th>
                                <th className="px-4 py-3 font-medium">Tanggal</th>
                                <th className="px-4 py-3 font-medium">Item</th>
                                <th className="px-4 py-3 font-medium">Kanal</th>
                                <th className="px-4 py-3 font-medium">Pelanggan</th>
                                <th className="px-4 py-3 text-right font-medium">Total Jual</th>
                                <th className="px-4 py-3 text-right font-medium">HPP</th>
                                <th className="px-4 py-3 text-right font-medium">Margin</th>
                                <th className="px-4 py-3 font-medium">Bayar</th>
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline">
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={10} className="px-4 py-6 text-center text-mute">
                                        {sales.length === 0 ? 'Belum ada penjualan.' : 'Tidak ada hasil.'}
                                    </td>
                                </tr>
                            )}
                            {filtered.map((s, index) => (
                                <tr
                                    key={s.id}
                                    onClick={() => router.visit(route('sales.show', s.id))}
                                    className="cursor-pointer hover:bg-hairline-soft"
                                >
                                    <td className="px-4 py-3 text-mute">{index + 1}</td>
                                    <td className="px-4 py-3 text-ink">{formatDate(s.date)}</td>
                                    <td className="px-4 py-3 text-body">{itemsSummary(s)}</td>
                                    <td className="px-4 py-3 text-body">{s.sales_channel.name}</td>
                                    <td className="px-4 py-3 text-body">{s.customer?.name ?? '-'}</td>
                                    <td className="px-4 py-3 text-right text-ink">
                                        {formatRupiah(s.sell_total)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-body">
                                        {formatRupiah(s.hpp_total)}
                                    </td>
                                    <td className={`px-4 py-3 text-right font-medium ${Number(s.margin_total) < 0 ? 'text-error' : 'text-ink'}`}>
                                        {formatRupiah(s.margin_total)}
                                    </td>
                                    <td className="px-4 py-3">
                                        <PaymentStatus sale={s} />
                                    </td>
                                    <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                                        <IconButton
                                            icon={Trash2}
                                            label="Hapus"
                                            onClick={() => destroy(s.id)}
                                            className="text-error hover:bg-error/10"
                                        />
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

/** Sisa piutang dihitung dari nilai jual bersih dikurangi pembayaran yang tercatat. */
function PaymentStatus({ sale }) {
    const outstanding =
        Number(sale.sell_total) -
        Number(sale.fee_total) -
        (sale.payments ?? []).reduce((sum, p) => sum + Number(p.amount), 0);

    if (outstanding <= 0.005) {
        return <span className="rounded-full bg-hairline-soft px-2 py-0.5 text-[12px] text-body">Lunas</span>;
    }

    return (
        <span className="rounded-full bg-error/10 px-2 py-0.5 text-[12px] font-medium text-error">
            {formatRupiah(outstanding)}
        </span>
    );
}
