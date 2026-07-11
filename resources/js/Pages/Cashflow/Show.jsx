import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatDate, formatRupiah } from '@/lib/format';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';

const SOURCE_LABELS = {
    capital: 'Modal',
    operational: 'Operasional',
    other: 'Lain-lain',
    other_income: 'Pendapatan Lain-lain',
    raw_material_purchase: 'Pembelian Bahan Mentah',
    finished_goods_purchase: 'Pembelian Barang Jadi',
    production: 'Produksi',
    sale: 'Penjualan',
};

export default function Show({ bankAccount, cashflows, totals }) {
    const [search, setSearch] = useState('');
    const net = totals.in - totals.out;

    const filtered = cashflows.filter((c) =>
        [SOURCE_LABELS[c.source] ?? c.source, c.category]
            .join(' ')
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <Link
                        href={route('cashflows.index')}
                        className="mb-2 inline-flex items-center gap-1 text-[13px] text-mute hover:text-ink"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Kembali ke Daftar Kas
                    </Link>
                    <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">
                        Cashflow
                    </p>
                    <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                        {bankAccount.bank_name}
                    </h2>
                    <p className="mt-1 text-[14px] text-mute">{bankAccount.account_holder}</p>
                </div>
            }
        >
            <Head title={`Cashflow — ${bankAccount.bank_name}`} />

            <div className="space-y-6 p-4 sm:p-6 lg:p-8">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <p className="text-[12px] text-mute">Saldo Saat Ini</p>
                        <p className="mt-2 text-[24px] font-semibold leading-[32px] tracking-[-0.96px] text-ink">
                            {formatRupiah(bankAccount.current_balance)}
                        </p>
                    </div>
                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <p className="text-[12px] text-mute">Total Kas Masuk</p>
                        <p className="mt-2 text-[24px] font-semibold leading-[32px] tracking-[-0.96px] text-ink">
                            {formatRupiah(totals.in)}
                        </p>
                    </div>
                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <p className="text-[12px] text-mute">Total Kas Keluar</p>
                        <p className="mt-2 text-[24px] font-semibold leading-[32px] tracking-[-0.96px] text-ink">
                            {formatRupiah(totals.out)}
                        </p>
                    </div>
                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <p className="text-[12px] text-mute">Arus Kas Bersih</p>
                        <p className="mt-2 text-[24px] font-semibold leading-[32px] tracking-[-0.96px] text-ink">
                            {formatRupiah(net)}
                        </p>
                    </div>
                </div>

                <TextInput
                    type="text"
                    placeholder="Cari transaksi..."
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
                                <th className="px-4 py-3 font-medium">Sumber</th>
                                <th className="px-4 py-3 font-medium">Kategori</th>
                                <th className="px-4 py-3 text-right font-medium">Jumlah</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline">
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-4 py-6 text-center text-mute">
                                        {cashflows.length === 0 ? 'Belum ada transaksi cashflow.' : 'Tidak ada hasil.'}
                                    </td>
                                </tr>
                            )}
                            {filtered.map((c, index) => (
                                <tr key={c.id}>
                                    <td className="px-4 py-3 text-mute">{index + 1}</td>
                                    <td className="px-4 py-3 text-ink">{formatDate(c.date)}</td>
                                    <td className="px-4 py-3 text-body">{SOURCE_LABELS[c.source] ?? c.source}</td>
                                    <td className="px-4 py-3 text-body">{c.category}</td>
                                    <td className={`px-4 py-3 text-right ${c.type === 'in' ? 'text-link' : 'text-error'}`}>
                                        {c.type === 'out' && '-'}
                                        {formatRupiah(c.amount)}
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
