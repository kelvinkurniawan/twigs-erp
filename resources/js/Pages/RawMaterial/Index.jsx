import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import IconButton from '@/Components/IconButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import SlideOver from '@/Components/SlideOver';
import TextInput from '@/Components/TextInput';
import { formatNumber, formatRupiah } from '@/lib/format';
import { Head, useForm, router } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Index({ rawMaterials }) {
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [search, setSearch] = useState('');
    const [stockFilter, setStockFilter] = useState('all');
    const [unitFilter, setUnitFilter] = useState('');
    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: '',
        unit: '',
        min_stock: '',
        notes: '',
    });

    const openCreate = () => {
        setEditing(null);
        reset();
        setShowForm(true);
    };

    const openEdit = (material) => {
        setEditing(material);
        setData({
            name: material.name,
            unit: material.unit,
            min_stock: material.min_stock ?? '',
            notes: material.notes ?? '',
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
            put(route('raw-materials.update', editing.id), { onSuccess });
        } else {
            post(route('raw-materials.store'), { onSuccess });
        }
    };

    const destroy = (id) => {
        if (confirm('Hapus bahan mentah ini?')) {
            router.delete(route('raw-materials.destroy', id));
        }
    };

    const units = [...new Set(rawMaterials.map((m) => m.unit))].sort();

    const filtered = rawMaterials.filter((m) => {
        const matchesSearch = [m.name, m.unit].join(' ').toLowerCase().includes(search.toLowerCase());
        const matchesStock =
            stockFilter === 'all' ||
            (stockFilter === 'available' && m.current_stock > 0) ||
            (stockFilter === 'empty' && m.current_stock <= 0);
        const matchesUnit = unitFilter === '' || m.unit === unitFilter;

        return matchesSearch && matchesStock && matchesUnit;
    });

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">
                            Persediaan
                        </p>
                        <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                            Bahan Mentah
                        </h2>
                    </div>
                    <PrimaryButton type="button" onClick={openCreate}>
                        Tambah Bahan
                    </PrimaryButton>
                </div>
            }
        >
            <Head title="Bahan Mentah" />

            <SlideOver
                title={editing ? 'Edit Bahan Mentah' : 'Tambah Bahan Mentah'}
                show={showForm}
                onClose={() => setShowForm(false)}
            >
                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <InputLabel htmlFor="name" value="Nama Bahan" />
                        <TextInput
                            id="name"
                            className="mt-1 block w-full"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                        />
                        <InputError message={errors.name} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="unit" value="Satuan (mis. meter, kg, roll)" />
                        <TextInput
                            id="unit"
                            className="mt-1 block w-full"
                            value={data.unit}
                            onChange={(e) => setData('unit', e.target.value)}
                        />
                        <InputError message={errors.unit} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="min_stock" value="Stok Minimum (opsional)" />
                        <TextInput
                            id="min_stock"
                            type="number"
                            step="0.01"
                            className="mt-1 block w-full"
                            value={data.min_stock}
                            onChange={(e) => setData('min_stock', e.target.value)}
                        />
                        <p className="mt-1 text-[12px] text-mute">
                            Dapat notifikasi kalau stok turun sampai atau di bawah angka ini.
                        </p>
                        <InputError message={errors.min_stock} className="mt-1" />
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
                <div className="flex flex-wrap gap-3">
                    <TextInput
                        type="text"
                        placeholder="Cari bahan mentah..."
                        className="w-full sm:w-64"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <select
                        className="w-full flex-shrink-0 rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink sm:w-44"
                        value={stockFilter}
                        onChange={(e) => setStockFilter(e.target.value)}
                    >
                        <option value="all">Semua Stok</option>
                        <option value="available">Stok Tersedia</option>
                        <option value="empty">Stok Habis</option>
                    </select>

                    <select
                        className="w-full flex-shrink-0 rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink sm:w-44"
                        value={unitFilter}
                        onChange={(e) => setUnitFilter(e.target.value)}
                    >
                        <option value="">Semua Satuan</option>
                        {units.map((unit) => (
                            <option key={unit} value={unit}>
                                {unit}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="overflow-hidden rounded-lg bg-canvas-elevated shadow-card">
                    <table className="min-w-full divide-y divide-hairline text-[14px]">
                        <thead className="bg-hairline-soft text-left text-mute">
                            <tr>
                                <th className="px-4 py-3 font-medium">No</th>
                                <th className="px-4 py-3 font-medium">Nama Bahan</th>
                                <th className="px-4 py-3 font-medium">Satuan</th>
                                <th className="px-4 py-3 text-right font-medium">Stok</th>
                                <th className="px-4 py-3 text-right font-medium">Harga Rata-rata</th>
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline">
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-4 py-6 text-center text-mute">
                                        {rawMaterials.length === 0 ? 'Belum ada bahan mentah.' : 'Tidak ada hasil.'}
                                    </td>
                                </tr>
                            )}
                            {filtered.map((m, index) => (
                                <tr key={m.id}>
                                    <td className="px-4 py-3 text-mute">{index + 1}</td>
                                    <td className="px-4 py-3 text-ink">{m.name}</td>
                                    <td className="px-4 py-3 text-body">{m.unit}</td>
                                    <td className="px-4 py-3 text-right">
                                        <span className={m.is_low_stock ? 'font-medium text-error' : 'text-ink'}>
                                            {formatNumber(m.current_stock)} {m.unit}
                                        </span>
                                        {m.is_low_stock && (
                                            <span className="ml-1 rounded-sm bg-error/10 px-1.5 py-0.5 text-[10px] uppercase text-error">
                                                Rendah
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-right text-ink">
                                        {formatRupiah(m.avg_cost)}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <IconButton
                                            icon={Pencil}
                                            label="Edit"
                                            onClick={() => openEdit(m)}
                                            className="text-mute hover:bg-hairline-soft hover:text-ink"
                                        />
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
