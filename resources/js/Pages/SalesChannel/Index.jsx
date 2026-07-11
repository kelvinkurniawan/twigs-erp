import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import IconButton from '@/Components/IconButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import SlideOver from '@/Components/SlideOver';
import TextInput from '@/Components/TextInput';
import { Head, useForm, router } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Index({ salesChannels }) {
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [search, setSearch] = useState('');
    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: '',
        fee_percentage: '',
    });

    const openCreate = () => {
        setEditing(null);
        reset();
        setShowForm(true);
    };

    const openEdit = (channel) => {
        setEditing(channel);
        setData({
            name: channel.name,
            fee_percentage: channel.fee_percentage ?? '',
        });
        setShowForm(true);
    };

    const submit = (e) => {
        e.preventDefault();
        const onSuccess = () => {
            reset();
            setShowForm(false);
            setEditing(null);
        };

        if (editing) {
            put(route('sales-channels.update', editing.id), { onSuccess });
        } else {
            post(route('sales-channels.store'), { onSuccess });
        }
    };

    const destroy = (id) => {
        if (confirm('Hapus kanal penjualan ini?')) {
            router.delete(route('sales-channels.destroy', id));
        }
    };

    const filtered = salesChannels.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">
                            Penjualan
                        </p>
                        <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                            Kanal Penjualan
                        </h2>
                    </div>
                    <PrimaryButton type="button" onClick={openCreate}>
                        Tambah Kanal
                    </PrimaryButton>
                </div>
            }
        >
            <Head title="Kanal Penjualan" />

            <SlideOver
                title={editing ? 'Edit Kanal Penjualan' : 'Tambah Kanal Penjualan'}
                show={showForm}
                onClose={() => setShowForm(false)}
            >
                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <InputLabel htmlFor="name" value="Nama Kanal (mis. Shopee, Tokopedia, Langsung)" />
                        <TextInput
                            id="name"
                            className="mt-1 block w-full"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                        />
                        <InputError message={errors.name} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="fee_percentage" value="Total Potongan (%, opsional)" />
                        <TextInput
                            id="fee_percentage"
                            type="number"
                            step="0.01"
                            min="0"
                            max="100"
                            placeholder="cth. 5 untuk potongan 5%"
                            className="mt-1 block w-full"
                            value={data.fee_percentage}
                            onChange={(e) => setData('fee_percentage', e.target.value)}
                        />
                        <InputError message={errors.fee_percentage} className="mt-1" />
                        <p className="mt-1 text-[12px] text-mute">
                            Potongan biaya admin/komisi kanal ini, mis. biaya marketplace.
                        </p>
                    </div>

                    <PrimaryButton disabled={processing} className="w-full">
                        {editing ? 'Simpan Perubahan' : 'Simpan'}
                    </PrimaryButton>
                </form>
            </SlideOver>

            <div className="space-y-4 p-4 sm:p-6 lg:p-8">
                <TextInput
                    type="text"
                    placeholder="Cari kanal..."
                    className="w-full sm:w-64"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <div className="overflow-hidden rounded-lg bg-canvas-elevated shadow-card">
                    <table className="min-w-full divide-y divide-hairline text-[14px]">
                        <thead className="bg-hairline-soft text-left text-mute">
                            <tr>
                                <th className="px-4 py-3 font-medium">No</th>
                                <th className="px-4 py-3 font-medium">Nama Kanal</th>
                                <th className="px-4 py-3 text-right font-medium">Total Potongan</th>
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline">
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-4 py-6 text-center text-mute">
                                        {salesChannels.length === 0 ? 'Belum ada kanal penjualan.' : 'Tidak ada hasil.'}
                                    </td>
                                </tr>
                            )}
                            {filtered.map((c, index) => (
                                <tr key={c.id}>
                                    <td className="px-4 py-3 text-mute">{index + 1}</td>
                                    <td className="px-4 py-3 text-ink">{c.name}</td>
                                    <td className="px-4 py-3 text-right text-ink">
                                        {Number(c.fee_percentage) > 0 ? `${Number(c.fee_percentage)}%` : '-'}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <IconButton
                                            icon={Pencil}
                                            label="Edit"
                                            onClick={() => openEdit(c)}
                                            className="mr-1 text-mute hover:text-ink"
                                        />
                                        <IconButton
                                            icon={Trash2}
                                            label="Hapus"
                                            onClick={() => destroy(c.id)}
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
