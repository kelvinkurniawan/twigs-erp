import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import CurrencyInput from '@/Components/CurrencyInput';
import IconButton from '@/Components/IconButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { formatDate, formatRupiah } from '@/lib/format';
import { Head, useForm, router } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';

const TYPE_LABELS = { in: 'Masuk', out: 'Keluar' };

export default function Index({ transactions, bankAccounts, totals }) {
    const [search, setSearch] = useState('');
    const { data, setData, post, processing, errors, reset } = useForm({
        bank_account_id: bankAccounts[0]?.id ?? '',
        date: new Date().toISOString().slice(0, 10),
        type: 'in',
        category: '',
        amount: '',
        description: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('other-transactions.store'), {
            onSuccess: () => reset('category', 'amount', 'description'),
        });
    };

    const destroy = (id) => {
        if (confirm('Hapus transaksi ini?')) {
            router.delete(route('other-transactions.destroy', id));
        }
    };

    const net = totals.in - totals.out;

    const filtered = transactions.filter((t) =>
        [t.bank_account.bank_name, t.category, t.description].join(' ').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">
                        Keuangan
                    </p>
                    <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                        Lain-lain
                    </h2>
                </div>
            }
        >
            <Head title="Lain-lain" />

            <div className="grid grid-cols-1 gap-6 p-4 sm:p-6 lg:grid-cols-3 lg:p-8">
                <form
                    onSubmit={submit}
                    className="space-y-4 rounded-lg bg-canvas-elevated p-6 shadow-card lg:col-span-1"
                >
                    <h3 className="text-[20px] font-semibold leading-[28px] tracking-[-0.4px] text-ink">
                        Tambah Transaksi Lain-lain
                    </h3>

                    {bankAccounts.length === 0 ? (
                        <p className="text-[14px] text-mute">
                            Tambahkan rekening bank terlebih dahulu sebelum mencatat transaksi.
                        </p>
                    ) : (
                        <>
                            <div>
                                <InputLabel htmlFor="bank_account_id" value="Rekening" />
                                <select
                                    id="bank_account_id"
                                    className="mt-1 block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                                    value={data.bank_account_id}
                                    onChange={(e) => setData('bank_account_id', e.target.value)}
                                >
                                    {bankAccounts.map((a) => (
                                        <option key={a.id} value={a.id}>
                                            {a.bank_name}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={errors.bank_account_id} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="date" value="Tanggal" />
                                <TextInput
                                    id="date"
                                    type="date"
                                    className="mt-1 block w-full"
                                    value={data.date}
                                    onChange={(e) => setData('date', e.target.value)}
                                />
                                <InputError message={errors.date} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="type" value="Tipe" />
                                <select
                                    id="type"
                                    className="mt-1 block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                                    value={data.type}
                                    onChange={(e) => setData('type', e.target.value)}
                                >
                                    {Object.entries(TYPE_LABELS).map(([value, label]) => (
                                        <option key={value} value={value}>
                                            {label}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={errors.type} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="category" value="Kategori" />
                                <TextInput
                                    id="category"
                                    className="mt-1 block w-full"
                                    placeholder="cth. Bunga Bank, Denda, Hibah"
                                    value={data.category}
                                    onChange={(e) => setData('category', e.target.value)}
                                />
                                <InputError message={errors.category} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="amount" value="Jumlah (Rp)" />
                                <CurrencyInput
                                    id="amount"
                                    className="mt-1 block w-full"
                                    value={data.amount}
                                    onChange={(value) => setData('amount', value)}
                                />
                                <InputError message={errors.amount} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="description" value="Keterangan (opsional)" />
                                <textarea
                                    id="description"
                                    rows={3}
                                    className="mt-1 block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                />
                                <InputError message={errors.description} className="mt-1" />
                            </div>

                            <PrimaryButton disabled={processing} className="w-full">
                                Simpan
                            </PrimaryButton>
                        </>
                    )}
                </form>

                <div className="space-y-4 lg:col-span-2">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                            <p className="text-[12px] text-mute">Total Masuk</p>
                            <p className="mt-2 text-[24px] font-semibold leading-[32px] tracking-[-0.96px] text-ink">
                                {formatRupiah(totals.in)}
                            </p>
                        </div>
                        <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                            <p className="text-[12px] text-mute">Total Keluar</p>
                            <p className="mt-2 text-[24px] font-semibold leading-[32px] tracking-[-0.96px] text-ink">
                                {formatRupiah(totals.out)}
                            </p>
                        </div>
                        <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                            <p className="text-[12px] text-mute">Bersih</p>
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
                                    <th className="px-4 py-3 font-medium">Tipe</th>
                                    <th className="px-4 py-3 font-medium">Kategori</th>
                                    <th className="px-4 py-3 text-right font-medium">Jumlah</th>
                                    <th className="px-4 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-hairline">
                                {filtered.length === 0 && (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-6 text-center text-mute">
                                            {transactions.length === 0 ? 'Belum ada transaksi lain-lain.' : 'Tidak ada hasil.'}
                                        </td>
                                    </tr>
                                )}
                                {filtered.map((t, index) => (
                                    <tr key={t.id}>
                                        <td className="px-4 py-3 text-mute">{index + 1}</td>
                                        <td className="px-4 py-3 text-ink">{formatDate(t.date)}</td>
                                        <td className="px-4 py-3 text-ink">{t.bank_account.bank_name}</td>
                                        <td className={`px-4 py-3 ${t.type === 'in' ? 'text-link' : 'text-error'}`}>
                                            {TYPE_LABELS[t.type]}
                                        </td>
                                        <td className="px-4 py-3 text-body">{t.category}</td>
                                        <td className="px-4 py-3 text-right text-ink">
                                            {t.type === 'out' && '-'}
                                            {formatRupiah(t.amount)}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <IconButton
                                                icon={Trash2}
                                                label="Hapus"
                                                onClick={() => destroy(t.id)}
                                                className="text-error hover:bg-error/10"
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
