import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import CurrencyInput from '@/Components/CurrencyInput';
import IconButton from '@/Components/IconButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import SlideOver from '@/Components/SlideOver';
import TextInput from '@/Components/TextInput';
import { formatRupiah } from '@/lib/format';
import { Head, useForm, router } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Index({ bankAccounts }) {
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState('');
    const { data, setData, post, processing, errors, reset } = useForm({
        bank_name: '',
        account_holder: '',
        account_number: '',
        opening_balance: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('bank-accounts.store'), {
            onSuccess: () => {
                reset();
                setShowForm(false);
            },
        });
    };

    const destroy = (id) => {
        if (confirm('Hapus rekening ini?')) {
            router.delete(route('bank-accounts.destroy', id));
        }
    };

    const totalBalance = bankAccounts.reduce((sum, a) => sum + Number(a.current_balance), 0);

    const filtered = bankAccounts.filter((a) =>
        [a.bank_name, a.account_holder, a.account_number].join(' ').toLowerCase().includes(search.toLowerCase())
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
                            Rekening Bank
                        </h2>
                    </div>
                    <PrimaryButton type="button" onClick={() => setShowForm(true)}>
                        Tambah Rekening
                    </PrimaryButton>
                </div>
            }
        >
            <Head title="Rekening Bank" />

            <SlideOver title="Tambah Rekening" show={showForm} onClose={() => setShowForm(false)}>
                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <InputLabel htmlFor="bank_name" value="Nama Bank" />
                        <TextInput
                            id="bank_name"
                            className="mt-1 block w-full"
                            value={data.bank_name}
                            onChange={(e) => setData('bank_name', e.target.value)}
                        />
                        <InputError message={errors.bank_name} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="account_holder" value="Atas Nama" />
                        <TextInput
                            id="account_holder"
                            className="mt-1 block w-full"
                            value={data.account_holder}
                            onChange={(e) => setData('account_holder', e.target.value)}
                        />
                        <InputError message={errors.account_holder} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="account_number" value="Nomor Rekening" />
                        <TextInput
                            id="account_number"
                            className="mt-1 block w-full"
                            value={data.account_number}
                            onChange={(e) => setData('account_number', e.target.value)}
                        />
                        <InputError message={errors.account_number} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="opening_balance" value="Saldo Awal (Rp)" />
                        <CurrencyInput
                            id="opening_balance"
                            className="mt-1 block w-full"
                            value={data.opening_balance}
                            onChange={(value) => setData('opening_balance', value)}
                        />
                        <InputError message={errors.opening_balance} className="mt-1" />
                    </div>

                    <PrimaryButton disabled={processing} className="w-full">
                        Simpan
                    </PrimaryButton>
                </form>
            </SlideOver>

            <div className="space-y-4 p-4 sm:p-6 lg:p-8">
                <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                    <p className="text-[12px] text-mute">Total Saldo Rekening</p>
                    <p className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                        {formatRupiah(totalBalance)}
                    </p>
                </div>

                <TextInput
                    type="text"
                    placeholder="Cari rekening..."
                    className="w-full sm:w-64"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <div className="overflow-hidden rounded-lg bg-canvas-elevated shadow-card">
                    <table className="min-w-full divide-y divide-hairline text-[14px]">
                        <thead className="bg-hairline-soft text-left text-mute">
                            <tr>
                                <th className="px-4 py-3 font-medium">No</th>
                                <th className="px-4 py-3 font-medium">Bank</th>
                                <th className="px-4 py-3 font-medium">Atas Nama</th>
                                <th className="px-4 py-3 font-medium">No. Rekening</th>
                                <th className="px-4 py-3 text-right font-medium">Saldo</th>
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline">
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-4 py-6 text-center text-mute">
                                        {bankAccounts.length === 0 ? 'Belum ada rekening bank.' : 'Tidak ada hasil.'}
                                    </td>
                                </tr>
                            )}
                            {filtered.map((a, index) => (
                                <tr key={a.id}>
                                    <td className="px-4 py-3 text-mute">{index + 1}</td>
                                    <td className="px-4 py-3 text-ink">{a.bank_name}</td>
                                    <td className="px-4 py-3 text-ink">{a.account_holder}</td>
                                    <td className="px-4 py-3 text-body">{a.account_number}</td>
                                    <td className="px-4 py-3 text-right text-ink">
                                        {formatRupiah(a.current_balance)}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <IconButton
                                            icon={Trash2}
                                            label="Hapus"
                                            onClick={() => destroy(a.id)}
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
