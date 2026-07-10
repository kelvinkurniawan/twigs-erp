import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatDate, formatRupiah } from '@/lib/format';
import { Head } from '@inertiajs/react';
import { useState } from 'react';

const SOURCE_LABELS = {
    capital: 'Modal',
    operational: 'Operasional',
    other: 'Lain-lain',
    raw_material_purchase: 'Pembelian Bahan Mentah',
    finished_goods_purchase: 'Pembelian Barang Jadi',
    production: 'Produksi',
    sale: 'Penjualan',
};

export default function Index({ cashflows, totals }) {
    const [search, setSearch] = useState('');
    const net = totals.in - totals.out;

    const filtered = cashflows.filter((c) =>
        [c.bank_account.bank_name, SOURCE_LABELS[c.source] ?? c.source, c.category]
            .join(' ')
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">
                        Keuangan
                    </p>
                    <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                        Cashflow
                    </h2>
                </div>
            }
        >
            <Head title="Cashflow" />

            <div className="space-y-6 p-4 sm:p-6 lg:p-8">
                <p className="text-[14px] text-mute">
                    Ledger gabungan dari Penambahan Modal, Operasional, dan Lain-lain. Untuk mencatat transaksi baru,
                    buka salah satu modul tersebut.
                </p>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
                                <th className="px-4 py-3 font-medium">Rekening</th>
                                <th className="px-4 py-3 font-medium">Sumber</th>
                                <th className="px-4 py-3 font-medium">Kategori</th>
                                <th className="px-4 py-3 text-right font-medium">Jumlah</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline">
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-4 py-6 text-center text-mute">
                                        {cashflows.length === 0 ? 'Belum ada transaksi cashflow.' : 'Tidak ada hasil.'}
                                    </td>
                                </tr>
                            )}
                            {filtered.map((c, index) => (
                                <tr key={c.id}>
                                    <td className="px-4 py-3 text-mute">{index + 1}</td>
                                    <td className="px-4 py-3 text-ink">{formatDate(c.date)}</td>
                                    <td className="px-4 py-3 text-ink">{c.bank_account.bank_name}</td>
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
