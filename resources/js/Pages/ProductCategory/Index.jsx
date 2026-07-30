import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import IconButton from '@/Components/IconButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import SlideOver from '@/Components/SlideOver';
import TextInput from '@/Components/TextInput';
import { formatNumber } from '@/lib/format';
import { Head, useForm, router } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Index({ categories }) {
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [search, setSearch] = useState('');
    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: '',
        weight: '1',
        notes: '',
    });

    const openCreate = () => {
        setEditing(null);
        reset();
        setShowForm(true);
    };

    const openEdit = (category) => {
        setEditing(category);
        setData({
            name: category.name,
            weight: String(category.weight),
            notes: category.notes ?? '',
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
            put(route('product-categories.update', editing.id), { onSuccess });
        } else {
            post(route('product-categories.store'), { onSuccess });
        }
    };

    const destroy = (id) => {
        if (confirm('Hapus kategori produk ini?')) {
            router.delete(route('product-categories.destroy', id));
        }
    };

    const filtered = categories.filter((c) =>
        c.name.toLowerCase().includes(search.toLowerCase())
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
                            Kategori Produk
                        </h2>
                    </div>
                    <PrimaryButton type="button" onClick={openCreate}>
                        Tambah Kategori
                    </PrimaryButton>
                </div>
            }
        >
            <Head title="Kategori Produk" />

            <SlideOver
                title={editing ? 'Edit Kategori Produk' : 'Tambah Kategori Produk'}
                show={showForm}
                onClose={() => setShowForm(false)}
            >
                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <InputLabel htmlFor="name" value="Nama Kategori" />
                        <TextInput
                            id="name"
                            className="mt-1 block w-full"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                        />
                        <InputError message={errors.name} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="weight" value="Bobot HPP" />
                        <TextInput
                            id="weight"
                            type="number"
                            step="0.0001"
                            min="0.0001"
                            className="mt-1 block w-full"
                            value={data.weight}
                            onChange={(e) => setData('weight', e.target.value)}
                        />
                        <p className="mt-1 text-[12px] leading-[18px] text-mute">
                            Dipakai saat satu produksi menghasilkan beberapa jenis barang: biaya batch dibagi
                            menurut bobot. Pakai kategori yang paling umum sebagai patokan{' '}
                            <span className="font-mono">1</span>, lalu isi kategori lain relatif terhadapnya —
                            mis. celana pendek yang butuh sekitar 70% bahan diisi{' '}
                            <span className="font-mono">0.7</span>.
                        </p>
                        <InputError message={errors.weight} className="mt-1" />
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
                <div className="rounded-lg bg-canvas-elevated p-4 shadow-card">
                    <p className="text-[14px] leading-[22px] text-body">
                        Bobot kategori dipakai untuk membagi biaya satu produksi ke beberapa barang jadi
                        sekaligus. Bobot dibekukan saat produksi ditandai selesai, jadi mengubah angka di
                        sini tidak akan menggeser HPP produksi yang sudah lewat.
                    </p>
                </div>

                <TextInput
                    type="text"
                    placeholder="Cari kategori..."
                    className="w-full sm:w-64"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <div className="overflow-x-auto rounded-lg bg-canvas-elevated shadow-card">
                    <table className="min-w-full divide-y divide-hairline text-[14px]">
                        <thead className="bg-hairline-soft text-left text-mute">
                            <tr>
                                <th className="px-4 py-3 font-medium">No</th>
                                <th className="px-4 py-3 font-medium">Kategori</th>
                                <th className="px-4 py-3 text-right font-medium">Bobot</th>
                                <th className="px-4 py-3 text-right font-medium">Jumlah Produk</th>
                                <th className="px-4 py-3 font-medium">Keterangan</th>
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline">
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-4 py-6 text-center text-mute">
                                        {categories.length === 0
                                            ? 'Belum ada kategori produk.'
                                            : 'Tidak ada hasil.'}
                                    </td>
                                </tr>
                            )}
                            {filtered.map((c, index) => (
                                <tr key={c.id}>
                                    <td className="px-4 py-3 text-mute">{index + 1}</td>
                                    <td className="px-4 py-3 text-ink">{c.name}</td>
                                    <td className="px-4 py-3 text-right font-mono text-ink">
                                        {formatNumber(c.weight)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-body">
                                        {c.finished_goods_count}
                                    </td>
                                    <td className="px-4 py-3 text-body">{c.notes || '-'}</td>
                                    <td className="px-4 py-3 text-right">
                                        <IconButton
                                            icon={Pencil}
                                            label="Edit"
                                            onClick={() => openEdit(c)}
                                            className="text-mute hover:bg-hairline-soft hover:text-ink"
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
