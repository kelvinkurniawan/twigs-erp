import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import IconButton from '@/Components/IconButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import SlideOver from '@/Components/SlideOver';
import TextInput from '@/Components/TextInput';
import { formatNumber, formatRupiah } from '@/lib/format';
import { Head, useForm, router } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Index({ vendors }) {
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState('');
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        phone: '',
        notes: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('production-vendors.store'), {
            onSuccess: () => {
                reset();
                setShowForm(false);
            },
        });
    };

    const destroy = (id) => {
        if (confirm('Hapus vendor produksi ini?')) {
            router.delete(route('production-vendors.destroy', id));
        }
    };

    const filtered = vendors.filter((v) =>
        [v.name, v.phone].join(' ').toLowerCase().includes(search.toLowerCase())
    );

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">
                            Produksi
                        </p>
                        <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                            Vendor Produksi
                        </h2>
                    </div>
                    <PrimaryButton type="button" onClick={() => setShowForm(true)}>
                        Tambah Vendor
                    </PrimaryButton>
                </div>
            }
        >
            <Head title="Vendor Produksi" />

            <SlideOver title="Tambah Vendor Produksi" show={showForm} onClose={() => setShowForm(false)}>
                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <InputLabel htmlFor="name" value="Nama Vendor" />
                        <TextInput
                            id="name"
                            className="mt-1 block w-full"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                        />
                        <InputError message={errors.name} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="phone" value="No. Telepon (opsional)" />
                        <TextInput
                            id="phone"
                            className="mt-1 block w-full"
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                        />
                        <InputError message={errors.phone} className="mt-1" />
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
            </SlideOver>

            <div className="space-y-4 p-4 sm:p-6 lg:p-8">
                <TextInput
                    type="text"
                    placeholder="Cari vendor..."
                    className="w-full sm:w-64"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <div className="overflow-x-auto rounded-lg bg-canvas-elevated shadow-card">
                    <table className="min-w-full divide-y divide-hairline text-[14px]">
                        <thead className="bg-hairline-soft text-left text-mute">
                            <tr>
                                <th className="px-4 py-3 font-medium">No</th>
                                <th className="px-4 py-3 font-medium">Vendor</th>
                                <th className="px-4 py-3 text-right font-medium">Total Produksi</th>
                                <th className="px-4 py-3 text-right font-medium">Selesai</th>
                                <th className="px-4 py-3 text-right font-medium">Proses</th>
                                <th className="px-4 py-3 text-right font-medium">Batal</th>
                                <th className="px-4 py-3 text-right font-medium">Completion Rate</th>
                                <th className="px-4 py-3 text-right font-medium">Total Qty Selesai</th>
                                <th className="px-4 py-3 text-right font-medium">Rata² Qty/Hari</th>
                                <th className="px-4 py-3 text-right font-medium">Total Biaya</th>
                                <th className="px-4 py-3 text-right font-medium">Rata² Biaya/Unit</th>
                                <th className="px-4 py-3 text-right font-medium">Rata² Lead Time</th>
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline">
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={13} className="px-4 py-6 text-center text-mute">
                                        {vendors.length === 0 ? 'Belum ada vendor produksi.' : 'Tidak ada hasil.'}
                                    </td>
                                </tr>
                            )}
                            {filtered.map((v, index) => (
                                <tr key={v.id}>
                                    <td className="px-4 py-3 text-mute">{index + 1}</td>
                                    <td className="px-4 py-3 text-ink">
                                        {v.name}
                                        {v.phone && <span className="ml-1 text-body">({v.phone})</span>}
                                    </td>
                                    <td className="px-4 py-3 text-right text-ink">{v.stats.total}</td>
                                    <td className="px-4 py-3 text-right text-ink">{v.stats.completed}</td>
                                    <td className="px-4 py-3 text-right text-body">{v.stats.in_progress}</td>
                                    <td className="px-4 py-3 text-right text-error">{v.stats.cancelled}</td>
                                    <td className="px-4 py-3 text-right text-ink">{v.stats.completion_rate}%</td>
                                    <td className="px-4 py-3 text-right text-ink">
                                        {formatNumber(v.stats.total_qty_completed)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-ink">
                                        {formatNumber(v.stats.avg_qty_per_day)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-ink">
                                        {formatRupiah(v.stats.total_cost)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-ink">
                                        {formatRupiah(v.stats.avg_cost_per_unit)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-ink">
                                        {v.stats.avg_lead_time_days !== null ? `${v.stats.avg_lead_time_days} hari` : '-'}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <IconButton
                                            icon={Trash2}
                                            label="Hapus"
                                            onClick={() => destroy(v.id)}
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
