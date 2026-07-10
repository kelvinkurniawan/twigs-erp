import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import CurrencyInput from '@/Components/CurrencyInput';
import IconButton from '@/Components/IconButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import SlideOver from '@/Components/SlideOver';
import TextInput from '@/Components/TextInput';
import { formatDate, formatRupiah } from '@/lib/format';
import { Head, Link, useForm, router } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Index({ expenses, bankAccounts, categories, total }) {
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState('');
    const { data, setData, post, processing, errors, reset } = useForm({
        bank_account_id: bankAccounts[0]?.id ?? '',
        date: new Date().toISOString().slice(0, 10),
        operational_category_id: '',
        amount: '',
        description: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('operational-expenses.store'), {
            onSuccess: () => {
                reset('operational_category_id', 'amount', 'description');
                setShowForm(false);
            },
        });
    };

    const destroy = (id) => {
        if (confirm('Hapus beban operasional ini?')) {
            router.delete(route('operational-expenses.destroy', id));
        }
    };

    const filtered = expenses.filter((e) =>
        [e.bank_account.bank_name, e.category, e.description].join(' ').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">
                            Keuangan
                        </p>
                        <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                            Operasional
                        </h2>
                    </div>
                    <PrimaryButton type="button" onClick={() => setShowForm(true)}>
                        Tambah Beban Operasional
                    </PrimaryButton>
                </div>
            }
        >
            <Head title="Operasional" />

            <SlideOver title="Tambah Beban Operasional" show={showForm} onClose={() => setShowForm(false)}>
                {bankAccounts.length === 0 ? (
                    <p className="text-[14px] text-mute">
                        Tambahkan rekening bank terlebih dahulu sebelum mencatat beban operasional.
                    </p>
                ) : categories.length === 0 ? (
                    <p className="text-[14px] text-mute">
                        Belum ada kategori operasional.{' '}
                        <Link href={route('operational-categories.index')} className="text-link hover:text-link-deep">
                            Tambahkan kategori
                        </Link>{' '}
                        terlebih dahulu.
                    </p>
                ) : (
                    <form onSubmit={submit} className="space-y-4">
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
                            <InputLabel htmlFor="operational_category_id" value="Kategori" />
                            <select
                                id="operational_category_id"
                                className="mt-1 block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                                value={data.operational_category_id}
                                onChange={(e) => setData('operational_category_id', e.target.value)}
                            >
                                <option value="" disabled>
                                    Pilih kategori
                                </option>
                                {categories.map((parent) => (
                                    <optgroup key={parent.id} label={parent.name}>
                                        {parent.children.length > 0 ? (
                                            parent.children.map((child) => (
                                                <option key={child.id} value={child.id}>
                                                    {child.name}
                                                </option>
                                            ))
                                        ) : (
                                            // no sub-category yet — fall back to the parent itself so it stays selectable
                                            <option value={parent.id}>{parent.name}</option>
                                        )}
                                    </optgroup>
                                ))}
                            </select>
                            <InputError message={errors.operational_category_id} className="mt-1" />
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
                    </form>
                )}
            </SlideOver>

            <div className="space-y-4 p-4 sm:p-6 lg:p-8">
                <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                    <p className="text-[12px] text-mute">Total Beban Operasional</p>
                    <p className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                        {formatRupiah(total)}
                    </p>
                </div>

                <TextInput
                    type="text"
                    placeholder="Cari beban operasional..."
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
                                <th className="px-4 py-3 font-medium">Kategori</th>
                                <th className="px-4 py-3 text-right font-medium">Jumlah</th>
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline">
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-4 py-6 text-center text-mute">
                                        {expenses.length === 0 ? 'Belum ada beban operasional.' : 'Tidak ada hasil.'}
                                    </td>
                                </tr>
                            )}
                            {filtered.map((e, index) => (
                                <tr key={e.id}>
                                    <td className="px-4 py-3 text-mute">{index + 1}</td>
                                    <td className="px-4 py-3 text-ink">{formatDate(e.date)}</td>
                                    <td className="px-4 py-3 text-ink">{e.bank_account.bank_name}</td>
                                    <td className="px-4 py-3 text-body">{e.category}</td>
                                    <td className="px-4 py-3 text-right text-ink">
                                        {formatRupiah(e.amount)}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <IconButton
                                            icon={Trash2}
                                            label="Hapus"
                                            onClick={() => destroy(e.id)}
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
