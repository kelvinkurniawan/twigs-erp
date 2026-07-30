import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import CurrencyInput from '@/Components/CurrencyInput';
import IconButton from '@/Components/IconButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import SlideOver from '@/Components/SlideOver';
import TextInput from '@/Components/TextInput';
import { formatNumber, formatRupiah } from '@/lib/format';
import { Head, useForm, router } from '@inertiajs/react';
import { ImageOff, Pencil, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function Index({ finishedGoods, productCategories }) {
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [photoPreview, setPhotoPreview] = useState(null);
    const [search, setSearch] = useState('');
    const [stockFilter, setStockFilter] = useState('all');
    const [unitFilter, setUnitFilter] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const { data, setData, post, transform, processing, errors, reset } = useForm({
        name: '',
        sku: '',
        barcode: '',
        product_category_id: '',
        unit: '',
        sell_price: '',
        min_stock: '',
        is_active: true,
        photo: null,
        notes: '',
    });

    useEffect(() => {
        return () => {
            if (photoPreview) URL.revokeObjectURL(photoPreview);
        };
    }, [photoPreview]);

    const openCreate = () => {
        setEditing(null);
        reset();
        setPhotoPreview(null);
        setShowForm(true);
    };

    const openEdit = (good) => {
        setEditing(good);
        setData({
            name: good.name,
            sku: good.sku ?? '',
            barcode: good.barcode ?? '',
            product_category_id: good.product_category_id ?? '',
            unit: good.unit,
            sell_price: good.sell_price ?? '',
            min_stock: good.min_stock ?? '',
            is_active: good.is_active,
            photo: null,
            notes: good.notes ?? '',
        });
        setPhotoPreview(good.photo_url);
        setShowForm(true);
    };

    const onPhotoChange = (e) => {
        const file = e.target.files[0] ?? null;
        setData('photo', file);
        setPhotoPreview(file ? URL.createObjectURL(file) : null);
    };

    const submit = (e) => {
        e.preventDefault();
        const onSuccess = () => {
            reset();
            setShowForm(false);
            setEditing(null);
            setPhotoPreview(null);
        };

        // PHP can't parse multipart bodies on PUT requests, so spoof the method via a
        // normal POST + `_method` field instead of calling put() directly (Inertia doesn't
        // do this automatically for FormData that has no actual file in it).
        transform((data) => (editing ? { ...data, _method: 'put' } : data));

        if (editing) {
            post(route('finished-goods.update', editing.id), { onSuccess, forceFormData: true });
        } else {
            post(route('finished-goods.store'), { onSuccess, forceFormData: true });
        }
    };

    const destroy = (id) => {
        if (confirm('Hapus barang jadi ini?')) {
            router.delete(route('finished-goods.destroy', id));
        }
    };

    const units = [...new Set(finishedGoods.map((g) => g.unit))].sort();
    const categoryNames = [...new Set(finishedGoods.map((g) => g.product_category?.name).filter(Boolean))].sort();

    const filtered = finishedGoods.filter((g) => {
        const matchesSearch = [g.name, g.sku, g.barcode, g.product_category?.name, g.unit]
            .join(' ')
            .toLowerCase()
            .includes(search.toLowerCase());
        const matchesStock =
            stockFilter === 'all' ||
            (stockFilter === 'available' && g.current_stock > 0) ||
            (stockFilter === 'empty' && g.current_stock <= 0);
        const matchesUnit = unitFilter === '' || g.unit === unitFilter;
        const matchesCategory = categoryFilter === '' || g.product_category?.name === categoryFilter;
        const matchesStatus =
            statusFilter === 'all' ||
            (statusFilter === 'active' && g.is_active) ||
            (statusFilter === 'inactive' && !g.is_active);

        return matchesSearch && matchesStock && matchesUnit && matchesCategory && matchesStatus;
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
                            Barang Jadi
                        </h2>
                    </div>
                    <PrimaryButton type="button" onClick={openCreate}>
                        Tambah Barang
                    </PrimaryButton>
                </div>
            }
        >
            <Head title="Barang Jadi" />

            <SlideOver
                title={editing ? 'Edit Barang Jadi' : 'Tambah Barang Jadi'}
                show={showForm}
                onClose={() => setShowForm(false)}
            >
                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <InputLabel value="Foto Produk (opsional)" />
                        <div className="mt-1 flex items-center gap-3">
                            {photoPreview ? (
                                <img src={photoPreview} alt="" className="h-16 w-16 rounded-md object-cover shadow-border" />
                            ) : (
                                <div className="flex h-16 w-16 items-center justify-center rounded-md bg-hairline-soft text-faint">
                                    <ImageOff className="h-6 w-6" />
                                </div>
                            )}
                            <input
                                type="file"
                                accept="image/*"
                                onChange={onPhotoChange}
                                className="block w-full text-[14px] text-body file:mr-3 file:rounded-md file:border-0 file:bg-hairline-soft file:px-3 file:py-2 file:text-[14px] file:text-ink"
                            />
                        </div>
                        <InputError message={errors.photo} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="name" value="Nama Barang" />
                        <TextInput
                            id="name"
                            className="mt-1 block w-full"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                        />
                        <InputError message={errors.name} className="mt-1" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="sku" value="SKU (opsional)" />
                            <TextInput
                                id="sku"
                                className="mt-1 block w-full"
                                value={data.sku}
                                onChange={(e) => setData('sku', e.target.value)}
                            />
                            <InputError message={errors.sku} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="barcode" value="Barcode (opsional)" />
                            <TextInput
                                id="barcode"
                                className="mt-1 block w-full"
                                value={data.barcode}
                                onChange={(e) => setData('barcode', e.target.value)}
                            />
                            <InputError message={errors.barcode} className="mt-1" />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="product_category_id" value="Kategori" />
                            <select
                                id="product_category_id"
                                className="mt-1 block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                                value={data.product_category_id}
                                onChange={(e) => setData('product_category_id', e.target.value)}
                            >
                                <option value="">Pilih kategori...</option>
                                {productCategories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                            <InputError message={errors.product_category_id} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="unit" value="Satuan" />
                            <TextInput
                                id="unit"
                                className="mt-1 block w-full"
                                placeholder="pcs, unit, box"
                                value={data.unit}
                                onChange={(e) => setData('unit', e.target.value)}
                            />
                            <InputError message={errors.unit} className="mt-1" />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="sell_price" value="Harga Jual Default (Rp)" />
                            <CurrencyInput
                                id="sell_price"
                                className="mt-1 block w-full"
                                value={data.sell_price}
                                onChange={(value) => setData('sell_price', value)}
                            />
                            <InputError message={errors.sell_price} className="mt-1" />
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
                            <InputError message={errors.min_stock} className="mt-1" />
                        </div>
                    </div>

                    <label className="flex items-center gap-2 text-[14px] text-ink">
                        <input
                            type="checkbox"
                            checked={data.is_active}
                            onChange={(e) => setData('is_active', e.target.checked)}
                            className="rounded-sm border-hairline text-ink focus:ring-ink"
                        />
                        Produk aktif dijual
                    </label>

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
                        {editing ? 'Simpan Perubahan' : 'Simpan'}
                    </PrimaryButton>
                </form>
            </SlideOver>

            <div className="space-y-4 p-4 sm:p-6 lg:p-8">
                <div className="flex flex-wrap gap-3">
                    <TextInput
                        type="text"
                        placeholder="Cari nama, SKU, barcode..."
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

                    <select
                        className="w-full flex-shrink-0 rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink sm:w-44"
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                    >
                        <option value="">Semua Kategori</option>
                        {categoryNames.map((category) => (
                            <option key={category} value={category}>
                                {category}
                            </option>
                        ))}
                    </select>

                    <select
                        className="w-full flex-shrink-0 rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink sm:w-44"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="all">Semua Status</option>
                        <option value="active">Aktif</option>
                        <option value="inactive">Nonaktif</option>
                    </select>
                </div>

                <div className="overflow-x-auto rounded-lg bg-canvas-elevated shadow-card">
                    <table className="min-w-full divide-y divide-hairline text-[14px]">
                        <thead className="bg-hairline-soft text-left text-mute">
                            <tr>
                                <th className="px-4 py-3 font-medium">No</th>
                                <th className="px-4 py-3 font-medium">Foto</th>
                                <th className="px-4 py-3 font-medium">Nama Barang</th>
                                <th className="px-4 py-3 font-medium">SKU</th>
                                <th className="px-4 py-3 font-medium">Kategori</th>
                                <th className="px-4 py-3 font-medium">Satuan</th>
                                <th className="px-4 py-3 text-right font-medium">Stok</th>
                                <th className="px-4 py-3 text-right font-medium">HPP Rata-rata</th>
                                <th className="px-4 py-3 text-right font-medium">Harga Jual</th>
                                <th className="px-4 py-3 font-medium">Status</th>
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline">
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={11} className="px-4 py-6 text-center text-mute">
                                        {finishedGoods.length === 0 ? 'Belum ada barang jadi.' : 'Tidak ada hasil.'}
                                    </td>
                                </tr>
                            )}
                            {filtered.map((g, index) => (
                                <tr
                                    key={g.id}
                                    onClick={() => router.visit(route('finished-goods.show', g.id))}
                                    className="cursor-pointer hover:bg-hairline-soft"
                                >
                                    <td className="px-4 py-3 text-mute">{index + 1}</td>
                                    <td className="px-4 py-3">
                                        {g.photo_url ? (
                                            <img src={g.photo_url} alt="" className="h-10 w-10 rounded-md object-cover shadow-border" />
                                        ) : (
                                            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-hairline-soft text-faint">
                                                <ImageOff className="h-4 w-4" />
                                            </div>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-ink">{g.name}</td>
                                    <td className="px-4 py-3 text-body">{g.sku || '-'}</td>
                                    <td className="px-4 py-3 text-body">{g.product_category?.name || '-'}</td>
                                    <td className="px-4 py-3 text-body">{g.unit}</td>
                                    <td className="px-4 py-3 text-right">
                                        <span className={g.is_low_stock ? 'font-medium text-error' : 'text-ink'}>
                                            {formatNumber(g.current_stock)} {g.unit}
                                        </span>
                                        {g.is_low_stock && (
                                            <span className="ml-1 rounded-sm bg-error/10 px-1.5 py-0.5 text-[10px] uppercase text-error">
                                                Rendah
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-right text-ink">
                                        {formatRupiah(g.avg_cost)}
                                    </td>
                                    <td className="px-4 py-3 text-right text-ink">
                                        {g.sell_price ? formatRupiah(g.sell_price) : '-'}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`rounded-sm px-1.5 py-0.5 text-[10px] uppercase ${
                                                g.is_active ? 'bg-hairline-soft text-mute' : 'bg-error/10 text-error'
                                            }`}
                                        >
                                            {g.is_active ? 'Aktif' : 'Nonaktif'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                                        <IconButton
                                            icon={Pencil}
                                            label="Edit"
                                            onClick={() => openEdit(g)}
                                            className="mr-1 text-mute hover:text-ink"
                                        />
                                        <IconButton
                                            icon={Trash2}
                                            label="Hapus"
                                            onClick={() => destroy(g.id)}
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
