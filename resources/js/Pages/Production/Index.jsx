import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import CurrencyInput from '@/Components/CurrencyInput';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import Pagination from '@/Components/Pagination';
import PrimaryButton from '@/Components/PrimaryButton';
import ProductionStatusBadge, { PaymentBadge } from '@/Components/ProductionStatusBadge';
import SlideOver from '@/Components/SlideOver';
import TextInput from '@/Components/TextInput';
import { formatDate, formatNumber, formatRupiah } from '@/lib/format';
import { Head, useForm, router } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';

export default function Index({ productions, rawMaterials, finishedGoods, productionVendors, filters }) {
    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState('');
    const [month, setMonth] = useState(filters.month ?? '');

    const onMonthChange = (value) => {
        setMonth(value);
        router.get(route('productions.index'), value ? { month: value } : {}, {
            preserveState: true,
            replace: true,
        });
    };

    const { data, setData, post, processing, errors, reset } = useForm({
        raw_material_id: rawMaterials[0]?.id ?? '',
        production_vendor_id: '',
        agreed_vendor_cost: '',
        quantity_used: '',
        finished_good_id: finishedGoods[0]?.id ?? '',
        date: new Date().toISOString().slice(0, 10),
        notes: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('productions.store'), {
            onSuccess: () => {
                reset('quantity_used', 'agreed_vendor_cost', 'notes');
                setShowForm(false);
            },
        });
    };

    const selectedMaterial = rawMaterials.find((m) => m.id === Number(data.raw_material_id));
    const materialCostPreview = (Number(data.quantity_used) || 0) * (selectedMaterial?.avg_cost ?? 0);

    const filtered = productions.data.filter((p) =>
        [p.raw_material.name, p.finished_good.name].join(' ').toLowerCase().includes(search.toLowerCase())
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
                            Produksi
                        </h2>
                    </div>
                    <PrimaryButton type="button" onClick={() => setShowForm(true)}>
                        Mulai Produksi
                    </PrimaryButton>
                </div>
            }
        >
            <Head title="Produksi" />

            <SlideOver title="Mulai Produksi" show={showForm} onClose={() => setShowForm(false)}>
                {rawMaterials.length === 0 || finishedGoods.length === 0 ? (
                    <p className="text-[14px] text-mute">
                        Tambahkan bahan mentah dan barang jadi terlebih dahulu.
                    </p>
                ) : (
                    <form onSubmit={submit} className="space-y-5">
                        <div>
                            <p className="mb-2 font-mono text-[11px] font-medium uppercase tracking-normal text-faint">
                                Konversi Bahan → Barang Jadi
                            </p>
                            <div className="flex items-start gap-2">
                                <div className="flex-1 space-y-2">
                                    <select
                                        id="raw_material_id"
                                        className="block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                                        value={data.raw_material_id}
                                        onChange={(e) => setData('raw_material_id', e.target.value)}
                                    >
                                        {rawMaterials.map((m) => (
                                            <option key={m.id} value={m.id}>
                                                {m.name} (stok: {formatNumber(m.current_stock)} {m.unit})
                                            </option>
                                        ))}
                                    </select>
                                    <TextInput
                                        id="quantity_used"
                                        type="number"
                                        step="0.01"
                                        placeholder={`Jumlah dipakai (${selectedMaterial?.unit ?? ''})`}
                                        className="block w-full"
                                        value={data.quantity_used}
                                        onChange={(e) => setData('quantity_used', e.target.value)}
                                    />
                                    <InputError message={errors.raw_material_id} />
                                    <InputError message={errors.quantity_used} />
                                </div>

                                <ArrowRight className="mt-2.5 h-5 w-5 flex-shrink-0 text-faint" />

                                <div className="flex-1 space-y-2">
                                    <select
                                        id="finished_good_id"
                                        className="block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                                        value={data.finished_good_id}
                                        onChange={(e) => setData('finished_good_id', e.target.value)}
                                    >
                                        {finishedGoods.map((g) => (
                                            <option key={g.id} value={g.id}>
                                                {g.name} ({g.unit})
                                            </option>
                                        ))}
                                    </select>
                                    <p className="text-[12px] text-mute">
                                        Jumlah jadi diisi nanti saat produksi ditandai selesai.
                                    </p>
                                    <InputError message={errors.finished_good_id} />
                                </div>
                            </div>
                            {materialCostPreview > 0 && (
                                <p className="mt-2 text-[12px] text-mute">
                                    Estimasi biaya bahan: {formatRupiah(materialCostPreview)}
                                </p>
                            )}
                        </div>

                        <hr className="border-hairline" />

                        <div className="space-y-4">
                            <div>
                                <InputLabel htmlFor="production_vendor_id" value="Vendor Produksi (opsional)" />
                                <select
                                    id="production_vendor_id"
                                    className="mt-1 block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                                    value={data.production_vendor_id}
                                    onChange={(e) => setData('production_vendor_id', e.target.value)}
                                >
                                    <option value="">Tanpa Vendor (Internal)</option>
                                    {productionVendors.map((v) => (
                                        <option key={v.id} value={v.id}>
                                            {v.name}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={errors.production_vendor_id} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="agreed_vendor_cost" value="Estimasi Biaya Vendor (opsional)" />
                                <CurrencyInput
                                    id="agreed_vendor_cost"
                                    className="mt-1 block w-full"
                                    value={data.agreed_vendor_cost}
                                    onChange={(value) => setData('agreed_vendor_cost', value)}
                                />
                                <p className="mt-1 text-[12px] text-mute">
                                    Biaya yang disepakati dengan vendor — dipakai untuk hitung utang usaha di Neraca.
                                </p>
                                <InputError message={errors.agreed_vendor_cost} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="date" value="Tanggal Mulai" />
                                <TextInput
                                    id="date"
                                    type="date"
                                    className="mt-1 block w-full"
                                    value={data.date}
                                    onChange={(e) => setData('date', e.target.value)}
                                />
                                <InputError message={errors.date} className="mt-1" />
                            </div>
                        </div>

                        <hr className="border-hairline" />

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

                        <p className="text-[12px] text-mute">
                            Jumlah hasil jadi, biaya produksi, rekening sumber, dan tanggal bayar diisi belakangan —
                            buka detail produksi setelah disimpan.
                        </p>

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
                        placeholder="Cari produksi..."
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

                <div className="overflow-x-auto rounded-lg bg-canvas-elevated shadow-card">
                    <table className="min-w-full divide-y divide-hairline text-[14px]">
                        <thead className="bg-hairline-soft text-left text-mute">
                            <tr>
                                <th className="px-4 py-3 font-medium">No</th>
                                <th className="px-4 py-3 font-medium">Tanggal</th>
                                <th className="px-4 py-3 font-medium">Konversi</th>
                                <th className="px-4 py-3 font-medium">Vendor</th>
                                <th className="px-4 py-3 text-right font-medium">HPP/unit</th>
                                <th className="px-4 py-3 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline">
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-4 py-6 text-center text-mute">
                                        {productions.data.length === 0 ? 'Belum ada catatan produksi.' : 'Tidak ada hasil.'}
                                    </td>
                                </tr>
                            )}
                            {filtered.map((p, index) => (
                                <tr
                                    key={p.id}
                                    onClick={() => router.visit(route('productions.show', p.id))}
                                    className="cursor-pointer hover:bg-hairline-soft"
                                >
                                    <td className="px-4 py-3 text-mute">{productions.from + index}</td>
                                    <td className="px-4 py-3 text-ink">{formatDate(p.date)}</td>
                                    <td className="px-4 py-3 text-ink">
                                        <div className="flex items-center gap-1.5">
                                            <span>
                                                {formatNumber(p.quantity_used)} {p.raw_material.unit} {p.raw_material.name}
                                            </span>
                                            <ArrowRight className="h-3.5 w-3.5 flex-shrink-0 text-faint" />
                                            <span>
                                                {p.quantity_produced && `${formatNumber(p.quantity_produced)} ${p.finished_good.unit} `}
                                                {p.finished_good.name}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-body">{p.production_vendor?.name ?? 'Internal'}</td>
                                    <td className="px-4 py-3 text-right text-ink">
                                        {p.cost_per_unit !== null ? formatRupiah(p.cost_per_unit) : '-'}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex flex-wrap items-center gap-1">
                                            <ProductionStatusBadge production={p} />
                                            <PaymentBadge production={p} />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <Pagination paginator={productions} />
            </div>
        </AuthenticatedLayout>
    );
}
