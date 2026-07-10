import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import CurrencyInput from '@/Components/CurrencyInput';
import IconButton from '@/Components/IconButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Pagination from '@/Components/Pagination';
import PrimaryButton from '@/Components/PrimaryButton';
import SlideOver from '@/Components/SlideOver';
import TextInput from '@/Components/TextInput';
import { formatDate, formatNumber, formatRupiah } from '@/lib/format';
import { Head, useForm, router } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Index({ purchases, bankAccounts, finishedGoods, filters }) {
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState('');
    const [month, setMonth] = useState(filters.month ?? '');

    const onMonthChange = (value) => {
        setMonth(value);
        router.get(route('finished-good-purchases.index'), value ? { month: value } : {}, {
            preserveState: true,
            replace: true,
        });
    };
    const { data, setData, post, processing, errors, reset } = useForm({
        finished_good_id: finishedGoods[0]?.id ?? '',
        bank_account_id: bankAccounts[0]?.id ?? '',
        date: new Date().toISOString().slice(0, 10),
        quantity: '',
        total_price: '',
        notes: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('finished-good-purchases.store'), {
            onSuccess: () => {
                reset('quantity', 'total_price', 'notes');
                setShowForm(false);
            },
        });
    };

    const destroy = (id) => {
        if (confirm('Hapus pembelian ini?')) {
            router.delete(route('finished-good-purchases.destroy', id));
        }
    };

    const selectedUnit = finishedGoods.find((g) => g.id === Number(data.finished_good_id))?.unit ?? '';
    const unitCostPreview = data.quantity > 0 ? Number(data.total_price) / Number(data.quantity) : 0;
    const filtered = purchases.data.filter((p) =>
        [p.finished_good.name, p.bank_account.bank_name, p.notes].join(' ').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">
                            Persediaan
                        </p>
                        <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                            Pembelian Barang Jadi
                        </h2>
                    </div>
                    <PrimaryButton type="button" onClick={() => setShowForm(true)}>
                        Tambah Pembelian
                    </PrimaryButton>
                </div>
            }
        >
            <Head title="Pembelian Barang Jadi" />

            <SlideOver title="Tambah Pembelian Barang Jadi" show={showForm} onClose={() => setShowForm(false)}>
                {finishedGoods.length === 0 || bankAccounts.length === 0 ? (
                    <p className="text-[14px] text-mute">
                        Tambahkan barang jadi dan rekening bank terlebih dahulu.
                    </p>
                ) : (
                    <form onSubmit={submit} className="space-y-4">
                        <div>
                            <InputLabel htmlFor="finished_good_id" value="Barang Jadi" />
                            <select
                                id="finished_good_id"
                                className="mt-1 block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                                value={data.finished_good_id}
                                onChange={(e) => setData('finished_good_id', e.target.value)}
                            >
                                {finishedGoods.map((g) => (
                                    <option key={g.id} value={g.id}>
                                        {g.name} ({g.unit})
                                    </option>
                                ))}
                            </select>
                            <InputError message={errors.finished_good_id} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="bank_account_id" value="Rekening Sumber" />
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
                            <InputLabel htmlFor="quantity" value={`Jumlah (${selectedUnit})`} />
                            <TextInput
                                id="quantity"
                                type="number"
                                step="0.01"
                                className="mt-1 block w-full"
                                value={data.quantity}
                                onChange={(e) => setData('quantity', e.target.value)}
                            />
                            <InputError message={errors.quantity} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="total_price" value="Total Harga Beli (Rp)" />
                            <CurrencyInput
                                id="total_price"
                                className="mt-1 block w-full"
                                value={data.total_price}
                                onChange={(value) => setData('total_price', value)}
                            />
                            <InputError message={errors.total_price} className="mt-1" />
                        </div>

                        <div className="rounded-md bg-hairline-soft px-3 py-2 text-[14px] text-ink">
                            HPP per {selectedUnit || 'unit'}: {formatRupiah(unitCostPreview)}
                        </div>

                        <div>
                            <InputLabel htmlFor="notes" value="Keterangan (opsional)" />
                            <textarea
                                id="notes"
                                rows={3}
                                className="mt-1 block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                                value={data.notes}
                                onChange={(e) => setData('notes', e.target.value)}
                            />
                            <InputError message={errors.notes} className="mt-1" />
                        </div>

                        <PrimaryButton disabled={processing} className="w-full">
                            Simpan
                        </PrimaryButton>
                    </form>
                )}
            </SlideOver>

            <div className="space-y-4 p-4 sm:p-6 lg:p-8">
                <div className="flex flex-wrap gap-3">
                    <TextInput
                        type="text"
                        placeholder="Cari pembelian..."
                        className="w-full sm:w-64"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <TextInput
                        type="month"
                        className="w-full flex-shrink-0 sm:w-44"
                        value={month}
                        onChange={(e) => onMonthChange(e.target.value)}
                    />
                </div>

                <div className="overflow-hidden rounded-lg bg-canvas-elevated shadow-card">
                    <table className="min-w-full divide-y divide-hairline text-[14px]">
                        <thead className="bg-hairline-soft text-left text-mute">
                            <tr>
                                <th className="px-4 py-3 font-medium">No</th>
                                <th className="px-4 py-3 font-medium">Tanggal</th>
                                <th className="px-4 py-3 font-medium">Barang</th>
                                <th className="px-4 py-3 font-medium">Rekening</th>
                                <th className="px-4 py-3 text-right font-medium">Jumlah</th>
                                <th className="px-4 py-3 text-right font-medium">HPP/unit</th>
                                <th className="px-4 py-3 text-right font-medium">Total</th>
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline">
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="px-4 py-6 text-center text-mute">
                                        {purchases.data.length === 0 ? 'Belum ada pembelian barang jadi.' : 'Tidak ada hasil.'}
                                    </td>
                                </tr>
                            )}
                            {filtered.map((p, index) => (
                                <tr key={p.id}>
                                    <td className="px-4 py-3 text-mute">{purchases.from + index}</td>
                                    <td className="px-4 py-3 text-ink">{formatDate(p.date)}</td>
                                    <td className="px-4 py-3 text-ink">{p.finished_good.name}</td>
                                    <td className="px-4 py-3 text-body">{p.bank_account.bank_name}</td>
                                    <td className="px-4 py-3 text-right text-ink">
                                        {formatNumber(p.quantity)} {p.finished_good.unit}
                                    </td>
                                    <td className="px-4 py-3 text-right text-ink">
                                        {formatRupiah(p.unit_cost)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-ink">
                                        {formatRupiah(p.total_price)}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <IconButton
                                            icon={Trash2}
                                            label="Hapus"
                                            onClick={() => destroy(p.id)}
                                            className="text-error hover:bg-error/10"
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <Pagination paginator={purchases} />
            </div>
        </AuthenticatedLayout>
    );
}
