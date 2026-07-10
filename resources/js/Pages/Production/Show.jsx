import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import CurrencyInput from '@/Components/CurrencyInput';
import IconButton from '@/Components/IconButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import ProductionStatusBadge from '@/Components/ProductionStatusBadge';
import TextInput from '@/Components/TextInput';
import { formatDate, formatNumber, formatRupiah } from '@/lib/format';
import { Head, Link, useForm, router } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Trash2 } from 'lucide-react';

export default function Show({ production, bankAccounts }) {
    const destroy = () => {
        if (confirm('Hapus catatan produksi ini?')) {
            router.delete(route('productions.destroy', production.id));
        }
    };

    const cancel = () => {
        if (confirm('Batalkan produksi ini? Bahan mentah yang sudah terpakai tidak otomatis dikembalikan.')) {
            router.patch(route('productions.cancel', production.id));
        }
    };

    const completeForm = useForm({
        quantity_produced: '',
        production_cost_total: '',
        completed_at: new Date().toISOString().slice(0, 10),
    });

    const submitComplete = (e) => {
        e.preventDefault();
        completeForm.patch(route('productions.complete', production.id));
    };

    const payForm = useForm({
        bank_account_id: bankAccounts[0]?.id ?? '',
        paid_at: new Date().toISOString().slice(0, 10),
    });

    const submitPay = (e) => {
        e.preventDefault();
        payForm.patch(route('productions.pay', production.id));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <Link
                            href={route('productions.index')}
                            className="mb-2 inline-flex items-center gap-1 text-[13px] text-mute hover:text-ink"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            Kembali ke Produksi
                        </Link>
                        <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">
                            Detail Produksi
                        </p>
                        <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                            {production.finished_good.name}
                        </h2>
                    </div>
                    <IconButton icon={Trash2} label="Hapus" onClick={destroy} className="text-error hover:bg-error/10" />
                </div>
            }
        >
            <Head title={`Produksi — ${production.finished_good.name}`} />

            <div className="grid grid-cols-1 gap-4 p-4 sm:p-6 lg:grid-cols-3 lg:p-8">
                <div className="space-y-4 lg:col-span-2">
                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <div className="flex items-center justify-between">
                            <p className="font-mono text-[11px] font-medium uppercase tracking-normal text-faint">
                                Konversi
                            </p>
                            <ProductionStatusBadge production={production} />
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-3 text-[16px] text-ink">
                            <span>
                                {formatNumber(production.quantity_used)} {production.raw_material.unit}{' '}
                                {production.raw_material.name}
                            </span>
                            <ArrowRight className="h-4 w-4 flex-shrink-0 text-faint" />
                            <span className="font-medium">
                                {production.quantity_produced
                                    ? `${formatNumber(production.quantity_produced)} ${production.finished_good.unit}`
                                    : 'Belum diketahui'}{' '}
                                {production.finished_good.name}
                            </span>
                        </div>

                        <dl className="mt-4 grid grid-cols-2 gap-4 border-t border-hairline pt-4 text-[14px] sm:grid-cols-3">
                            <div>
                                <dt className="text-mute">Vendor</dt>
                                <dd className="mt-1 text-ink">{production.production_vendor?.name ?? 'Internal'}</dd>
                            </div>
                            <div>
                                <dt className="text-mute">Tanggal Mulai</dt>
                                <dd className="mt-1 text-ink">{formatDate(production.date)}</dd>
                            </div>
                            <div>
                                <dt className="text-mute">Tanggal Selesai</dt>
                                <dd className="mt-1 text-ink">
                                    {production.completed_at ? formatDate(production.completed_at) : '-'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-mute">Biaya Bahan</dt>
                                <dd className="mt-1 text-ink">{formatRupiah(production.material_cost_total)}</dd>
                            </div>
                            <div>
                                <dt className="text-mute">Biaya Produksi</dt>
                                <dd className="mt-1 text-ink">
                                    {production.production_cost_total !== null
                                        ? formatRupiah(production.production_cost_total)
                                        : '-'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-mute">HPP per Unit</dt>
                                <dd className="mt-1 font-medium text-ink">
                                    {production.cost_per_unit !== null ? formatRupiah(production.cost_per_unit) : '-'}
                                </dd>
                            </div>
                        </dl>

                        {production.notes && (
                            <div className="mt-4 border-t border-hairline pt-4 text-[14px]">
                                <p className="text-mute">Keterangan</p>
                                <p className="mt-1 text-ink">{production.notes}</p>
                            </div>
                        )}
                    </div>

                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <p className="font-mono text-[11px] font-medium uppercase tracking-normal text-faint">
                            Pembayaran
                        </p>
                        {production.paid_at ? (
                            <dl className="mt-3 grid grid-cols-2 gap-4 text-[14px]">
                                <div>
                                    <dt className="text-mute">Dibayar dari</dt>
                                    <dd className="mt-1 text-ink">{production.bank_account.bank_name}</dd>
                                </div>
                                <div>
                                    <dt className="text-mute">Tanggal Bayar</dt>
                                    <dd className="mt-1 text-ink">{formatDate(production.paid_at)}</dd>
                                </div>
                            </dl>
                        ) : (
                            <p className="mt-2 text-[14px] text-mute">
                                {production.status === 'completed'
                                    ? 'Belum dibayar.'
                                    : 'Pembayaran bisa dicatat setelah produksi selesai.'}
                            </p>
                        )}
                    </div>
                </div>

                <div className="space-y-4">
                    {production.status === 'in_progress' && (
                        <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                            <p className="font-mono text-[11px] font-medium uppercase tracking-normal text-faint">
                                Selesaikan Produksi
                            </p>
                            <form onSubmit={submitComplete} className="mt-3 space-y-4">
                                <div>
                                    <InputLabel
                                        htmlFor="quantity_produced"
                                        value={`Jumlah Jadi (${production.finished_good.unit})`}
                                    />
                                    <TextInput
                                        id="quantity_produced"
                                        type="number"
                                        step="0.01"
                                        className="mt-1 block w-full"
                                        value={completeForm.data.quantity_produced}
                                        onChange={(e) => completeForm.setData('quantity_produced', e.target.value)}
                                    />
                                    <InputError message={completeForm.errors.quantity_produced} className="mt-1" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="production_cost_total" value="Biaya Produksi (Rp, borongan)" />
                                    <CurrencyInput
                                        id="production_cost_total"
                                        className="mt-1 block w-full"
                                        value={completeForm.data.production_cost_total}
                                        onChange={(value) => completeForm.setData('production_cost_total', value)}
                                    />
                                    <InputError message={completeForm.errors.production_cost_total} className="mt-1" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="completed_at" value="Tanggal Selesai" />
                                    <TextInput
                                        id="completed_at"
                                        type="date"
                                        className="mt-1 block w-full"
                                        value={completeForm.data.completed_at}
                                        onChange={(e) => completeForm.setData('completed_at', e.target.value)}
                                    />
                                    <InputError message={completeForm.errors.completed_at} className="mt-1" />
                                </div>

                                <PrimaryButton disabled={completeForm.processing} className="w-full">
                                    Tandai Selesai
                                </PrimaryButton>
                            </form>

                            <button
                                onClick={cancel}
                                className="mt-3 w-full text-center text-[13px] text-error hover:underline"
                            >
                                Batalkan Produksi
                            </button>
                        </div>
                    )}

                    {production.status === 'completed' && !production.paid_at && (
                        <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                            <p className="font-mono text-[11px] font-medium uppercase tracking-normal text-faint">
                                Bayar Produksi
                            </p>
                            <div className="mt-3 rounded-md bg-hairline-soft px-3 py-2 text-[14px] text-ink">
                                Jumlah dibayar:{' '}
                                <span className="font-semibold">{formatRupiah(production.production_cost_total)}</span>
                            </div>
                            <form onSubmit={submitPay} className="mt-4 space-y-4">
                                <div>
                                    <InputLabel htmlFor="bank_account_id" value="Rekening Sumber" />
                                    <select
                                        id="bank_account_id"
                                        className="mt-1 block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                                        value={payForm.data.bank_account_id}
                                        onChange={(e) => payForm.setData('bank_account_id', e.target.value)}
                                    >
                                        {bankAccounts.map((a) => (
                                            <option key={a.id} value={a.id}>
                                                {a.bank_name}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={payForm.errors.bank_account_id} className="mt-1" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="paid_at" value="Tanggal Bayar" />
                                    <TextInput
                                        id="paid_at"
                                        type="date"
                                        className="mt-1 block w-full"
                                        value={payForm.data.paid_at}
                                        onChange={(e) => payForm.setData('paid_at', e.target.value)}
                                    />
                                    <InputError message={payForm.errors.paid_at} className="mt-1" />
                                </div>

                                <PrimaryButton disabled={payForm.processing} className="w-full">
                                    Simpan Pembayaran
                                </PrimaryButton>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
