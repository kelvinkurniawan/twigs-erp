import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import IconButton from '@/Components/IconButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import SlideOver from '@/Components/SlideOver';
import TextInput from '@/Components/TextInput';
import { Head, useForm, router } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Index({ salesChannels }) {
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState('');
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('sales-channels.store'), {
            onSuccess: () => {
                reset();
                setShowForm(false);
            },
        });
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
                    <PrimaryButton type="button" onClick={() => setShowForm(true)}>
                        Tambah Kanal
                    </PrimaryButton>
                </div>
            }
        >
            <Head title="Kanal Penjualan" />

            <SlideOver title="Tambah Kanal Penjualan" show={showForm} onClose={() => setShowForm(false)}>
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

                    <PrimaryButton disabled={processing} className="w-full">
                        Simpan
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
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline">
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={3} className="px-4 py-6 text-center text-mute">
                                        {salesChannels.length === 0 ? 'Belum ada kanal penjualan.' : 'Tidak ada hasil.'}
                                    </td>
                                </tr>
                            )}
                            {filtered.map((c, index) => (
                                <tr key={c.id}>
                                    <td className="px-4 py-3 text-mute">{index + 1}</td>
                                    <td className="px-4 py-3 text-ink">{c.name}</td>
                                    <td className="px-4 py-3 text-right">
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
