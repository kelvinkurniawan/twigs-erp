import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import CurrencyInput from '@/Components/CurrencyInput';
import IconButton from '@/Components/IconButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import SlideOver from '@/Components/SlideOver';
import TextInput from '@/Components/TextInput';
import { formatDate, formatRupiah } from '@/lib/format';
import { Head, useForm, router } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';

// stored value -> Indonesian label shown in the UI
const SOURCE_LABELS = {
    'Own Capital': 'Modal Sendiri',
    Loan: 'Pinjaman',
    Investor: 'Investor',
    Other: 'Lainnya',
};

export default function Index({ businessCapitals, bankAccounts }) {
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState('');
    const { data, setData, post, processing, errors, reset } = useForm({
        bank_account_id: bankAccounts[0]?.id ?? '',
        date: new Date().toISOString().slice(0, 10),
        source: Object.keys(SOURCE_LABELS)[0],
        amount: '',
        notes: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('business-capital.store'), {
            onSuccess: () => {
                reset('amount', 'notes');
                setShowForm(false);
            },
        });
    };

    const destroy = (id) => {
        if (confirm('Hapus catatan modal ini?')) {
            router.delete(route('business-capital.destroy', id));
        }
    };

    const total = businessCapitals.reduce((sum, m) => sum + Number(m.amount), 0);

    const filtered = businessCapitals.filter((m) =>
        [m.bank_account.bank_name, SOURCE_LABELS[m.source] ?? m.source, m.notes]
            .join(' ')
            .toLowerCase()
            .includes(search.toLowerCase())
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
                            Modal Usaha
                        </h2>
                    </div>
                    <PrimaryButton type="button" onClick={() => setShowForm(true)}>
                        Tambah Modal
                    </PrimaryButton>
                </div>
            }
        >
            <Head title="Modal Usaha" />

            <SlideOver title="Tambah Modal" show={showForm} onClose={() => setShowForm(false)}>
                {bankAccounts.length === 0 ? (
                    <p className="text-[14px] text-mute">
                        Tambahkan rekening bank terlebih dahulu sebelum mencatat modal usaha.
                    </p>
                ) : (
                    <form onSubmit={submit} className="space-y-4">
                        <div>
                            <InputLabel htmlFor="bank_account_id" value="Rekening Penerima" />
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
                            <InputLabel htmlFor="source" value="Sumber Modal" />
                            <select
                                id="source"
                                className="mt-1 block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                                value={data.source}
                                onChange={(e) => setData('source', e.target.value)}
                            >
                                {Object.entries(SOURCE_LABELS).map(([value, label]) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                            <InputError message={errors.source} className="mt-1" />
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
                <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                    <p className="text-[12px] text-mute">Total Modal Usaha</p>
                    <p className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                        {formatRupiah(total)}
                    </p>
                </div>

                <TextInput
                    type="text"
                    placeholder="Cari modal usaha..."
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
                                <th className="px-4 py-3 font-medium">Keterangan</th>
                                <th className="px-4 py-3 text-right font-medium">Jumlah</th>
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline">
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-4 py-6 text-center text-mute">
                                        {businessCapitals.length === 0 ? 'Belum ada catatan modal usaha.' : 'Tidak ada hasil.'}
                                    </td>
                                </tr>
                            )}
                            {filtered.map((m, index) => (
                                <tr key={m.id}>
                                    <td className="px-4 py-3 text-mute">{index + 1}</td>
                                    <td className="px-4 py-3 text-ink">{formatDate(m.date)}</td>
                                    <td className="px-4 py-3 text-ink">{m.bank_account.bank_name}</td>
                                    <td className="px-4 py-3 text-ink">
                                        {SOURCE_LABELS[m.source] ?? m.source}
                                    </td>
                                    <td className="px-4 py-3 text-body">{m.notes || '-'}</td>
                                    <td className="px-4 py-3 text-right text-ink">
                                        {formatRupiah(m.amount)}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <IconButton
                                            icon={Trash2}
                                            label="Hapus"
                                            onClick={() => destroy(m.id)}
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
