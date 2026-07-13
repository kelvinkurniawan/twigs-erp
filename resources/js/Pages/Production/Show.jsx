import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import CurrencyInput from '@/Components/CurrencyInput';
import IconButton from '@/Components/IconButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import ProductionStatusBadge, { PaymentBadge } from '@/Components/ProductionStatusBadge';
import TextInput from '@/Components/TextInput';
import { formatDate, formatNumber, formatRupiah } from '@/lib/format';
import { confirmDialog } from '@/lib/swal';
import { Head, Link, useForm, router } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Show({ production, bankAccounts }) {
    const [editingQuantity, setEditingQuantity] = useState(false);
    const [editingPaymentId, setEditingPaymentId] = useState(null);

    const destroy = async () => {
        const confirmed = await confirmDialog({
            title: 'Hapus catatan produksi?',
            text: 'Tindakan ini tidak bisa dibatalkan.',
            confirmText: 'Ya, hapus',
            danger: true,
        });
        if (confirmed) router.delete(route('productions.destroy', production.id));
    };

    const cancel = async () => {
        const confirmed = await confirmDialog({
            title: 'Batalkan produksi ini?',
            text: 'Bahan mentah yang sudah terpakai tidak otomatis dikembalikan ke stok.',
            confirmText: 'Ya, batalkan',
            danger: true,
        });
        if (confirmed) router.patch(route('productions.cancel', production.id));
    };

    const totalPaid = production.payments.reduce((sum, p) => sum + Number(p.amount), 0);

    const completeForm = useForm({
        quantity_produced: '',
        completed_at: new Date().toISOString().slice(0, 10),
    });

    const submitComplete = async (e) => {
        e.preventDefault();

        const confirmed = await confirmDialog({
            title: 'Tandai produksi selesai?',
            text:
                `Pastikan semua pembayaran sudah diinput dengan benar. Total dibayar saat ini: ${formatRupiah(totalPaid)}. ` +
                `Setelah ditandai selesai, barang jadi akan langsung masuk stok dan HPP dihitung dari total pembayaran ini ` +
                `— pembayaran yang menyusul setelahnya akan tetap menaikkan HPP, tapi stok yang sudah masuk tidak dihitung ulang.`,
            confirmText: 'Ya, tandai selesai',
        });

        if (!confirmed) return;

        completeForm.patch(route('productions.complete', production.id));
    };

    const quantityForm = useForm({
        quantity_produced: production.quantity_produced ?? '',
        completed_at: production.completed_at?.slice(0, 10) ?? '',
    });

    const submitQuantity = (e) => {
        e.preventDefault();
        quantityForm.patch(route('productions.update', production.id), {
            onSuccess: () => setEditingQuantity(false),
        });
    };

    const payForm = useForm({
        bank_account_id: bankAccounts[0]?.id ?? '',
        amount: '',
        paid_at: new Date().toISOString().slice(0, 10),
        notes: '',
    });

    const submitPay = (e) => {
        e.preventDefault();
        payForm.post(route('productions.payments.store', production.id), {
            onSuccess: () => payForm.reset('amount', 'notes'),
        });
    };

    const editPaymentForm = useForm({
        bank_account_id: '',
        amount: '',
        paid_at: '',
        notes: '',
    });

    const startEditPayment = (payment) => {
        editPaymentForm.setData({
            bank_account_id: payment.bank_account_id,
            amount: payment.amount,
            paid_at: payment.paid_at?.slice(0, 10) ?? '',
            notes: payment.notes ?? '',
        });
        setEditingPaymentId(payment.id);
    };

    const submitEditPayment = (e, payment) => {
        e.preventDefault();
        editPaymentForm.patch(route('productions.payments.update', [production.id, payment.id]), {
            onSuccess: () => setEditingPaymentId(null),
        });
    };

    const deletePayment = async (payment) => {
        const confirmed = await confirmDialog({
            title: 'Hapus pembayaran ini?',
            text: 'Catatan cashflow terkait juga akan ikut terhapus.',
            confirmText: 'Ya, hapus',
            danger: true,
        });
        if (confirmed) router.delete(route('productions.payments.destroy', [production.id, payment.id]));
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
                            <div className="flex items-center gap-2">
                                {production.status === 'completed' && !editingQuantity && (
                                    <IconButton
                                        icon={Pencil}
                                        label="Edit hasil jadi"
                                        onClick={() => {
                                            quantityForm.setData({
                                                quantity_produced: production.quantity_produced ?? '',
                                                completed_at: production.completed_at?.slice(0, 10) ?? '',
                                            });
                                            setEditingQuantity(true);
                                        }}
                                        className="text-mute hover:bg-hairline-soft hover:text-ink"
                                    />
                                )}
                                <ProductionStatusBadge production={production} />
                            </div>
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

                        {editingQuantity && (
                            <form
                                onSubmit={submitQuantity}
                                className="mt-4 grid grid-cols-1 gap-4 border-t border-hairline pt-4 sm:grid-cols-2"
                            >
                                <div>
                                    <InputLabel
                                        htmlFor="edit_quantity_produced"
                                        value={`Jumlah Jadi (${production.finished_good.unit})`}
                                    />
                                    <TextInput
                                        id="edit_quantity_produced"
                                        type="number"
                                        step="0.01"
                                        className="mt-1 block w-full"
                                        value={quantityForm.data.quantity_produced}
                                        onChange={(e) => quantityForm.setData('quantity_produced', e.target.value)}
                                    />
                                    <InputError message={quantityForm.errors.quantity_produced} className="mt-1" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="edit_completed_at" value="Tanggal Selesai" />
                                    <TextInput
                                        id="edit_completed_at"
                                        type="date"
                                        className="mt-1 block w-full"
                                        value={quantityForm.data.completed_at}
                                        onChange={(e) => quantityForm.setData('completed_at', e.target.value)}
                                    />
                                    <InputError message={quantityForm.errors.completed_at} className="mt-1" />
                                </div>

                                <div className="flex gap-2 sm:col-span-2">
                                    <PrimaryButton disabled={quantityForm.processing}>Simpan</PrimaryButton>
                                    <button
                                        type="button"
                                        onClick={() => setEditingQuantity(false)}
                                        className="rounded-md px-4 py-2 text-[14px] font-medium text-body hover:bg-hairline-soft"
                                    >
                                        Batal
                                    </button>
                                </div>
                            </form>
                        )}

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
                                <dt className="text-mute">Biaya Produksi (= total dibayar)</dt>
                                <dd className="mt-1 text-ink">{formatRupiah(totalPaid)}</dd>
                            </div>
                            <div>
                                <dt className="text-mute">HPP per Unit</dt>
                                <dd className="mt-1 font-medium text-ink">
                                    {production.cost_per_unit !== null ? formatRupiah(production.cost_per_unit) : '-'}
                                </dd>
                            </div>
                            {production.agreed_vendor_cost !== null && (
                                <>
                                    <div>
                                        <dt className="text-mute">Estimasi Biaya Vendor</dt>
                                        <dd className="mt-1 text-ink">{formatRupiah(production.agreed_vendor_cost)}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-mute">Sisa Utang ke Vendor</dt>
                                        <dd className="mt-1 font-medium text-ink">
                                            {formatRupiah(
                                                production.status === 'cancelled'
                                                    ? 0
                                                    : Math.max(0, production.agreed_vendor_cost - totalPaid)
                                            )}
                                        </dd>
                                    </div>
                                </>
                            )}
                        </dl>

                        {production.notes && (
                            <div className="mt-4 border-t border-hairline pt-4 text-[14px]">
                                <p className="text-mute">Keterangan</p>
                                <p className="mt-1 text-ink">{production.notes}</p>
                            </div>
                        )}
                    </div>

                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <div className="flex items-center justify-between">
                            <p className="font-mono text-[11px] font-medium uppercase tracking-normal text-faint">
                                Riwayat Pembayaran
                            </p>
                            <PaymentBadge production={production} />
                        </div>

                        <div className="mt-3 text-[14px]">
                            <p className="text-mute">Total Dibayar</p>
                            <p className="mt-1 font-medium text-ink">{formatRupiah(totalPaid)}</p>
                        </div>

                        {production.payments.length > 0 && (
                            <div className="mt-4 divide-y divide-hairline border-t border-hairline">
                                {production.payments.map((payment) =>
                                    editingPaymentId === payment.id ? (
                                        <form
                                            key={payment.id}
                                            onSubmit={(e) => submitEditPayment(e, payment)}
                                            className="space-y-4 py-4"
                                        >
                                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                                <div>
                                                    <InputLabel htmlFor={`edit_amount_${payment.id}`} value="Jumlah (Rp)" />
                                                    <CurrencyInput
                                                        id={`edit_amount_${payment.id}`}
                                                        className="mt-1 block w-full"
                                                        value={editPaymentForm.data.amount}
                                                        onChange={(value) => editPaymentForm.setData('amount', value)}
                                                    />
                                                    <InputError message={editPaymentForm.errors.amount} className="mt-1" />
                                                </div>

                                                <div>
                                                    <InputLabel htmlFor={`edit_bank_account_id_${payment.id}`} value="Rekening Sumber" />
                                                    <select
                                                        id={`edit_bank_account_id_${payment.id}`}
                                                        className="mt-1 block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                                                        value={editPaymentForm.data.bank_account_id}
                                                        onChange={(e) => editPaymentForm.setData('bank_account_id', e.target.value)}
                                                    >
                                                        {bankAccounts.map((a) => (
                                                            <option key={a.id} value={a.id}>
                                                                {a.bank_name}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <InputError message={editPaymentForm.errors.bank_account_id} className="mt-1" />
                                                </div>
                                            </div>

                                            <div>
                                                <InputLabel htmlFor={`edit_paid_at_${payment.id}`} value="Tanggal Bayar" />
                                                <TextInput
                                                    id={`edit_paid_at_${payment.id}`}
                                                    type="date"
                                                    className="mt-1 block w-full"
                                                    value={editPaymentForm.data.paid_at}
                                                    onChange={(e) => editPaymentForm.setData('paid_at', e.target.value)}
                                                />
                                                <InputError message={editPaymentForm.errors.paid_at} className="mt-1" />
                                            </div>

                                            <div>
                                                <InputLabel htmlFor={`edit_notes_${payment.id}`} value="Keterangan (opsional)" />
                                                <TextInput
                                                    id={`edit_notes_${payment.id}`}
                                                    className="mt-1 block w-full"
                                                    value={editPaymentForm.data.notes}
                                                    onChange={(e) => editPaymentForm.setData('notes', e.target.value)}
                                                />
                                                <InputError message={editPaymentForm.errors.notes} className="mt-1" />
                                            </div>

                                            <div className="flex gap-2">
                                                <PrimaryButton disabled={editPaymentForm.processing}>Simpan</PrimaryButton>
                                                <button
                                                    type="button"
                                                    onClick={() => setEditingPaymentId(null)}
                                                    className="rounded-md px-4 py-2 text-[14px] font-medium text-body hover:bg-hairline-soft"
                                                >
                                                    Batal
                                                </button>
                                            </div>
                                        </form>
                                    ) : (
                                        <div key={payment.id} className="flex items-center justify-between py-3 text-[14px]">
                                            <div>
                                                <p className="text-ink">{formatRupiah(payment.amount)}</p>
                                                <p className="text-mute">
                                                    {formatDate(payment.paid_at)} · {payment.bank_account.bank_name}
                                                    {payment.notes ? ` · ${payment.notes}` : ''}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <IconButton
                                                    icon={Pencil}
                                                    label="Edit pembayaran"
                                                    onClick={() => startEditPayment(payment)}
                                                    className="text-mute hover:bg-hairline-soft hover:text-ink"
                                                />
                                                <IconButton
                                                    icon={Trash2}
                                                    label="Hapus pembayaran"
                                                    onClick={() => deletePayment(payment)}
                                                    className="text-error hover:bg-error/10"
                                                />
                                            </div>
                                        </div>
                                    )
                                )}
                            </div>
                        )}

                        {production.status !== 'cancelled' && totalPaid <= 0 && (
                            <form onSubmit={submitPay} className="mt-4 space-y-4 border-t border-hairline pt-4">
                                <p className="font-mono text-[11px] font-medium uppercase tracking-normal text-faint">
                                    Catat Pembayaran Baru
                                </p>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <InputLabel htmlFor="amount" value="Jumlah (Rp)" />
                                        <CurrencyInput
                                            id="amount"
                                            className="mt-1 block w-full"
                                            value={payForm.data.amount}
                                            onChange={(value) => payForm.setData('amount', value)}
                                        />
                                        <InputError message={payForm.errors.amount} className="mt-1" />
                                    </div>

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

                                <div>
                                    <InputLabel htmlFor="payment_notes" value="Keterangan (opsional, mis. DP, Termin 1)" />
                                    <TextInput
                                        id="payment_notes"
                                        className="mt-1 block w-full"
                                        value={payForm.data.notes}
                                        onChange={(e) => payForm.setData('notes', e.target.value)}
                                    />
                                    <InputError message={payForm.errors.notes} className="mt-1" />
                                </div>

                                <PrimaryButton disabled={payForm.processing} className="w-full">
                                    Simpan Pembayaran
                                </PrimaryButton>
                            </form>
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

                                <p className="text-[12px] text-mute">
                                    Biaya produksi otomatis mengikuti total pembayaran yang dicatat di bawah — tidak
                                    diinput manual di sini.
                                </p>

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
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
