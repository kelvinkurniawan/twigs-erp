import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import CurrencyInput from '@/Components/CurrencyInput';
import IconButton from '@/Components/IconButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import ReceiptPreview from '@/Components/ReceiptPreview';
import SlideOver from '@/Components/SlideOver';
import TextInput from '@/Components/TextInput';
import { formatDate, formatNumber, formatRupiah } from '@/lib/format';
import { confirmDialog } from '@/lib/swal';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Pencil, Printer, RotateCcw, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function Show({ sale, storeProfile, bankAccounts, finishedGoods }) {
    const [showReturnForm, setShowReturnForm] = useState(false);

    const destroy = async () => {
        const confirmed = await confirmDialog({
            title: 'Hapus transaksi penjualan ini?',
            text: 'Tindakan ini tidak bisa dibatalkan.',
            confirmText: 'Ya, hapus',
            danger: true,
        });
        if (confirmed) router.delete(route('sales.destroy', sale.id));
    };

    const deleteReturn = async (saleReturnId) => {
        const confirmed = await confirmDialog({
            title: 'Hapus retur ini?',
            text: 'Stok dan pergerakan kas terkait retur ini akan ikut dibatalkan.',
            confirmText: 'Ya, hapus',
            danger: true,
        });
        if (confirmed) router.delete(route('sales.returns.destroy', [sale.id, saleReturnId]));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between print:hidden">
                    <div>
                        <Link
                            href={route('sales.index')}
                            className="mb-2 inline-flex items-center gap-1 text-[13px] text-mute hover:text-ink"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            Kembali ke Penjualan
                        </Link>
                        <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">
                            Detail Penjualan
                        </p>
                        <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                            {formatDate(sale.date)}
                        </h2>
                    </div>
                    <div className="flex items-center gap-2">
                        <IconButton
                            icon={Printer}
                            label="Cetak Nota"
                            onClick={() => window.print()}
                            className="text-ink hover:bg-hairline-soft"
                        />
                        <IconButton
                            icon={RotateCcw}
                            label="Retur"
                            onClick={() => setShowReturnForm(true)}
                            className="text-ink hover:bg-hairline-soft"
                        />
                        <Link href={route('sales.edit', sale.id)}>
                            <IconButton
                                icon={Pencil}
                                label="Edit"
                                className="text-ink hover:bg-hairline-soft"
                            />
                        </Link>
                        <IconButton
                            icon={Trash2}
                            label="Hapus"
                            onClick={destroy}
                            className="text-error hover:bg-error/10"
                        />
                    </div>
                </div>
            }
        >
            <Head title={`Penjualan — ${formatDate(sale.date)}`} />

            <ReturnForm
                sale={sale}
                bankAccounts={bankAccounts}
                finishedGoods={finishedGoods}
                show={showReturnForm}
                onClose={() => setShowReturnForm(false)}
            />

            <div className="p-4 sm:p-6 lg:p-8 print:hidden">
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                    <div className="space-y-4 lg:col-span-2">
                        <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                            <p className="font-mono text-[11px] font-medium uppercase tracking-normal text-faint">
                                Item
                            </p>
                            <div className="mt-3 divide-y divide-hairline border-t border-hairline">
                                {sale.items.map((item) => (
                                    <div key={item.id} className="flex items-center justify-between py-3 text-[14px]">
                                        <div>
                                            <p className="text-ink">
                                                {formatNumber(item.quantity)} {item.finished_good.unit}{' '}
                                                {item.finished_good.name}
                                            </p>
                                            <p className="text-mute">
                                                @ {formatRupiah(item.sell_unit_price)}
                                            </p>
                                        </div>
                                        <p className="font-medium text-ink">{formatRupiah(item.sell_total)}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <PaymentPanel sale={sale} bankAccounts={bankAccounts} />

                        {sale.returns.length > 0 && (
                            <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                                <p className="font-mono text-[11px] font-medium uppercase tracking-normal text-faint">
                                    Riwayat Retur
                                </p>
                                <div className="mt-3 divide-y divide-hairline border-t border-hairline">
                                    {sale.returns.map((r) => (
                                        <div key={r.id} className="flex items-center justify-between py-3 text-[14px]">
                                            <div>
                                                <p className="text-ink">
                                                    {formatNumber(r.returned_quantity)} {r.sale_item.finished_good.unit}{' '}
                                                    {r.sale_item.finished_good.name}
                                                    {r.replacement_finished_good && (
                                                        <>
                                                            {' → '}
                                                            {formatNumber(r.replacement_quantity)}{' '}
                                                            {r.replacement_finished_good.unit} {r.replacement_finished_good.name}
                                                        </>
                                                    )}
                                                </p>
                                                <p className="text-mute">
                                                    {formatDate(r.date)}
                                                    {r.reason ? ` · ${r.reason}` : ''}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className={
                                                        Number(r.price_difference) < 0
                                                            ? 'text-error'
                                                            : Number(r.price_difference) > 0
                                                              ? 'text-ink'
                                                              : 'text-mute'
                                                    }
                                                >
                                                    {Number(r.price_difference) === 0
                                                        ? '-'
                                                        : formatRupiah(r.price_difference)}
                                                </span>
                                                <IconButton
                                                    icon={Trash2}
                                                    label="Hapus retur"
                                                    onClick={() => deleteReturn(r.id)}
                                                    className="text-error hover:bg-error/10"
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {sale.notes && (
                            <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                                <p className="font-mono text-[11px] font-medium uppercase tracking-normal text-faint">
                                    Catatan
                                </p>
                                <p className="mt-2 text-[14px] text-ink">{sale.notes}</p>
                            </div>
                        )}
                    </div>

                    <div className="space-y-4">
                        <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                            <dl className="space-y-3 text-[14px]">
                                <div className="flex justify-between">
                                    <dt className="text-mute">Pelanggan</dt>
                                    <dd className="text-ink">{sale.customer?.name ?? '-'}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-mute">Kanal</dt>
                                    <dd className="text-ink">{sale.sales_channel.name}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-mute">Rekening</dt>
                                    <dd className="text-ink">{sale.bank_account.bank_name}</dd>
                                </div>
                                <div className="flex justify-between border-t border-hairline pt-3">
                                    <dt className="text-mute">Total Jual</dt>
                                    <dd className="font-medium text-ink">{formatRupiah(sale.sell_total)}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-mute">HPP</dt>
                                    <dd className="text-body">{formatRupiah(sale.hpp_total)}</dd>
                                </div>
                                {Number(sale.fee_total) > 0 && (
                                    <div className="flex justify-between">
                                        <dt className="text-mute">Potongan Biaya</dt>
                                        <dd className="text-body">-{formatRupiah(sale.fee_total)}</dd>
                                    </div>
                                )}
                                <div className="flex justify-between">
                                    <dt className="text-mute">Margin Bersih</dt>
                                    <dd className={`font-medium ${Number(sale.margin_total) < 0 ? 'text-error' : 'text-ink'}`}>
                                        {formatRupiah(sale.margin_total)}
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    </div>
                </div>
            </div>

            <Nota sale={sale} storeProfile={storeProfile} />
        </AuthenticatedLayout>
    );
}

function ReturnForm({ sale, bankAccounts, finishedGoods, show, onClose }) {
    const returnedByItem = sale.returns.reduce((acc, r) => {
        acc[r.sale_item_id] = (acc[r.sale_item_id] || 0) + Number(r.returned_quantity);
        return acc;
    }, {});

    const returnableItems = sale.items
        .map((item) => ({ ...item, remaining: Number(item.quantity) - (returnedByItem[item.id] || 0) }))
        .filter((item) => item.remaining > 0);

    const [data, setData] = useState({
        sale_item_id: returnableItems[0]?.id ?? '',
        returned_quantity: '',
        bank_account_id: bankAccounts[0]?.id ?? '',
        date: new Date().toISOString().slice(0, 10),
        reason: '',
        notes: '',
    });
    const [isExchange, setIsExchange] = useState(false);
    const [replacementGoodId, setReplacementGoodId] = useState('');
    const [replacementQuantity, setReplacementQuantity] = useState('');
    const [replacementUnitPrice, setReplacementUnitPrice] = useState('');
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);

    const selectedItem = returnableItems.find((item) => item.id === Number(data.sale_item_id));
    const returnedValue = selectedItem ? Number(data.returned_quantity || 0) * Number(selectedItem.sell_unit_price) : 0;

    const selectedReplacement = finishedGoods.find((g) => g.id === Number(replacementGoodId));
    const replacementValue = isExchange ? Number(replacementQuantity || 0) * Number(replacementUnitPrice || 0) : 0;
    const priceDifference = replacementValue - returnedValue;

    const selectReplacement = (goodId) => {
        setReplacementGoodId(goodId);
        const good = finishedGoods.find((g) => g.id === Number(goodId));
        setReplacementUnitPrice(good?.sell_price ?? '');
    };

    const reset = () => {
        setData({
            sale_item_id: returnableItems[0]?.id ?? '',
            returned_quantity: '',
            bank_account_id: bankAccounts[0]?.id ?? '',
            date: new Date().toISOString().slice(0, 10),
            reason: '',
            notes: '',
        });
        setIsExchange(false);
        setReplacementGoodId('');
        setReplacementQuantity('');
        setReplacementUnitPrice('');
    };

    const submit = (e) => {
        e.preventDefault();
        setProcessing(true);

        router.post(
            route('sales.returns.store', sale.id),
            {
                sale_item_id: data.sale_item_id,
                returned_quantity: data.returned_quantity,
                bank_account_id: data.bank_account_id,
                date: data.date,
                reason: data.reason || null,
                notes: data.notes || null,
                replacement_finished_good_id: isExchange ? replacementGoodId : null,
                replacement_quantity: isExchange ? replacementQuantity : null,
                replacement_sell_unit_price: isExchange ? replacementUnitPrice : null,
            },
            {
                onSuccess: () => {
                    reset();
                    onClose();
                },
                onError: (errs) => setErrors(errs),
                onFinish: () => setProcessing(false),
            }
        );
    };

    return (
        <SlideOver title="Retur / Tukar Barang" show={show} onClose={onClose}>
            {returnableItems.length === 0 ? (
                <p className="text-[14px] text-mute">Semua item di penjualan ini sudah diretur penuh.</p>
            ) : (
                <form onSubmit={submit} className="space-y-4">
                    <div>
                        <InputLabel htmlFor="sale_item_id" value="Item yang Diretur" />
                        <select
                            id="sale_item_id"
                            className="mt-1 block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                            value={data.sale_item_id}
                            onChange={(e) => setData({ ...data, sale_item_id: e.target.value })}
                        >
                            {returnableItems.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.finished_good.name} (sisa bisa diretur: {formatNumber(item.remaining)} {item.finished_good.unit})
                                </option>
                            ))}
                        </select>
                        <InputError message={errors.sale_item_id} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="returned_quantity" value={`Jumlah Diretur (${selectedItem?.finished_good.unit ?? ''})`} />
                        <TextInput
                            id="returned_quantity"
                            type="number"
                            step="0.01"
                            max={selectedItem?.remaining}
                            className="mt-1 block w-full"
                            value={data.returned_quantity}
                            onChange={(e) => setData({ ...data, returned_quantity: e.target.value })}
                        />
                        <InputError message={errors.returned_quantity} className="mt-1" />
                    </div>

                    <label className="flex items-center gap-2 text-[14px] text-ink">
                        <input
                            type="checkbox"
                            checked={isExchange}
                            onChange={(e) => setIsExchange(e.target.checked)}
                        />
                        Tukar dengan barang lain
                    </label>

                    {isExchange && (
                        <div className="space-y-4 border-l-2 border-hairline pl-4">
                            <div>
                                <InputLabel htmlFor="replacement_finished_good_id" value="Barang Pengganti" />
                                <select
                                    id="replacement_finished_good_id"
                                    className="mt-1 block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                                    value={replacementGoodId}
                                    onChange={(e) => selectReplacement(e.target.value)}
                                >
                                    <option value="">Pilih barang</option>
                                    {finishedGoods.map((good) => (
                                        <option key={good.id} value={good.id}>
                                            {good.name} (stok: {formatNumber(good.current_stock)} {good.unit})
                                        </option>
                                    ))}
                                </select>
                                <InputError message={errors.replacement_finished_good_id} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="replacement_quantity" value={`Jumlah Pengganti (${selectedReplacement?.unit ?? ''})`} />
                                <TextInput
                                    id="replacement_quantity"
                                    type="number"
                                    step="0.01"
                                    className="mt-1 block w-full"
                                    value={replacementQuantity}
                                    onChange={(e) => setReplacementQuantity(e.target.value)}
                                />
                                <InputError message={errors.replacement_quantity} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="replacement_sell_unit_price" value="Harga Satuan Pengganti" />
                                <CurrencyInput
                                    id="replacement_sell_unit_price"
                                    className="mt-1 block w-full"
                                    value={replacementUnitPrice}
                                    onChange={(value) => setReplacementUnitPrice(value)}
                                />
                                <InputError message={errors.replacement_sell_unit_price} className="mt-1" />
                            </div>
                        </div>
                    )}

                    <div className="rounded-md bg-hairline-soft px-3 py-2 text-[13px]">
                        {priceDifference > 0 && <p className="text-ink">Customer bayar tambahan: {formatRupiah(priceDifference)}</p>}
                        {priceDifference < 0 && <p className="text-error">Refund ke customer: {formatRupiah(Math.abs(priceDifference))}</p>}
                        {priceDifference === 0 && <p className="text-mute">Tidak ada selisih uang.</p>}
                    </div>

                    <div>
                        <InputLabel htmlFor="bank_account_id" value="Rekening" />
                        <select
                            id="bank_account_id"
                            className="mt-1 block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                            value={data.bank_account_id}
                            onChange={(e) => setData({ ...data, bank_account_id: e.target.value })}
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
                        <InputLabel htmlFor="return_date" value="Tanggal" />
                        <TextInput
                            id="return_date"
                            type="date"
                            className="mt-1 block w-full"
                            value={data.date}
                            onChange={(e) => setData({ ...data, date: e.target.value })}
                        />
                        <InputError message={errors.date} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="reason" value="Alasan (opsional)" />
                        <TextInput
                            id="reason"
                            className="mt-1 block w-full"
                            placeholder="mis. salah ukuran, cacat produksi"
                            value={data.reason}
                            onChange={(e) => setData({ ...data, reason: e.target.value })}
                        />
                        <InputError message={errors.reason} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="return_notes" value="Catatan (opsional)" />
                        <textarea
                            id="return_notes"
                            rows={2}
                            className="mt-1 block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                            value={data.notes}
                            onChange={(e) => setData({ ...data, notes: e.target.value })}
                        />
                        <InputError message={errors.notes} className="mt-1" />
                    </div>

                    <PrimaryButton disabled={processing} className="w-full">
                        Simpan Retur
                    </PrimaryButton>
                </form>
            )}
        </SlideOver>
    );
}

function Nota({ sale, storeProfile }) {
    const items = sale.items.map((item) => ({
        id: item.id,
        label: `${formatNumber(item.quantity)} ${item.finished_good.unit} ${item.finished_good.name} @ ${formatRupiah(item.sell_unit_price)}`,
        total: item.sell_total,
    }));

    return (
        <div className="hidden print:block print:p-8">
            <ReceiptPreview
                storeName={storeProfile.name || sale.user.name}
                logoUrl={storeProfile.logo_url}
                date={formatDate(sale.date)}
                customerName={sale.customer?.name}
                channelName={sale.sales_channel.name}
                items={items}
                total={sale.sell_total}
                notes={sale.notes}
                footerNote={storeProfile.receipt_note || 'Terima kasih'}
            />
        </div>
    );
}

function PaymentPanel({ sale, bankAccounts }) {
    const [editingId, setEditingId] = useState(null);

    const receivable = Number(sale.sell_total) - Number(sale.fee_total);
    const paid = sale.payments.reduce((sum, p) => sum + Number(p.amount), 0);
    const outstanding = receivable - paid;

    const payForm = useForm({
        bank_account_id: bankAccounts[0]?.id ?? '',
        amount: '',
        paid_at: new Date().toISOString().slice(0, 10),
        notes: '',
    });

    const editForm = useForm({ bank_account_id: '', amount: '', paid_at: '', notes: '' });

    const submitPay = (e) => {
        e.preventDefault();
        payForm.post(route('sales.payments.store', sale.id), {
            onSuccess: () => payForm.reset('amount', 'notes'),
        });
    };

    const startEdit = (payment) => {
        editForm.setData({
            bank_account_id: payment.bank_account_id,
            amount: payment.amount,
            paid_at: payment.paid_at?.slice(0, 10) ?? '',
            notes: payment.notes ?? '',
        });
        setEditingId(payment.id);
    };

    const submitEdit = (e, payment) => {
        e.preventDefault();
        editForm.patch(route('sales.payments.update', [sale.id, payment.id]), {
            onSuccess: () => setEditingId(null),
        });
    };

    const deletePayment = async (payment) => {
        const confirmed = await confirmDialog({
            title: 'Hapus pembayaran ini?',
            text: 'Catatan cashflow terkait ikut terhapus dan sisa piutang akan bertambah lagi.',
            confirmText: 'Ya, hapus',
            danger: true,
        });
        if (confirmed) router.delete(route('sales.payments.destroy', [sale.id, payment.id]));
    };

    return (
        <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
            <div className="flex items-center justify-between">
                <p className="font-mono text-[11px] font-medium uppercase tracking-normal text-faint">
                    Pembayaran
                </p>
                <span
                    className={`rounded-full px-2 py-0.5 text-[12px] font-medium ${
                        outstanding <= 0.005
                            ? 'bg-hairline-soft text-body'
                            : 'bg-error/10 text-error'
                    }`}
                >
                    {outstanding <= 0.005 ? 'Lunas' : `Piutang ${formatRupiah(outstanding)}`}
                </span>
            </div>

            <dl className="mt-3 grid grid-cols-3 gap-4 text-[14px]">
                <div>
                    <dt className="text-mute">Harus Dibayar</dt>
                    <dd className="mt-1 text-ink">{formatRupiah(receivable)}</dd>
                </div>
                <div>
                    <dt className="text-mute">Sudah Diterima</dt>
                    <dd className="mt-1 text-ink">{formatRupiah(paid)}</dd>
                </div>
                <div>
                    <dt className="text-mute">Sisa Piutang</dt>
                    <dd className="mt-1 font-medium text-ink">{formatRupiah(outstanding)}</dd>
                </div>
            </dl>

            {sale.payments.length > 0 && (
                <div className="mt-4 divide-y divide-hairline border-t border-hairline">
                    {sale.payments.map((payment) =>
                        editingId === payment.id ? (
                            <form key={payment.id} onSubmit={(e) => submitEdit(e, payment)} className="space-y-3 py-4">
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div>
                                        <InputLabel htmlFor={`amount_${payment.id}`} value="Jumlah (Rp)" />
                                        <CurrencyInput
                                            id={`amount_${payment.id}`}
                                            className="mt-1 block w-full"
                                            value={editForm.data.amount}
                                            onChange={(value) => editForm.setData('amount', value)}
                                        />
                                        <InputError message={editForm.errors.amount} className="mt-1" />
                                    </div>
                                    <div>
                                        <InputLabel htmlFor={`paid_at_${payment.id}`} value="Tanggal Terima" />
                                        <TextInput
                                            id={`paid_at_${payment.id}`}
                                            type="date"
                                            className="mt-1 block w-full"
                                            value={editForm.data.paid_at}
                                            onChange={(e) => editForm.setData('paid_at', e.target.value)}
                                        />
                                        <InputError message={editForm.errors.paid_at} className="mt-1" />
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <PrimaryButton disabled={editForm.processing}>Simpan</PrimaryButton>
                                    <button
                                        type="button"
                                        onClick={() => setEditingId(null)}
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
                                        onClick={() => startEdit(payment)}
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

            {outstanding > 0.005 && (
                <form onSubmit={submitPay} className="mt-4 space-y-3 border-t border-hairline pt-4">
                    <p className="font-mono text-[11px] font-medium uppercase tracking-normal text-faint">
                        Catat Pelunasan
                    </p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                            <InputLabel htmlFor="pay_amount" value="Jumlah Diterima (Rp)" />
                            <CurrencyInput
                                id="pay_amount"
                                className="mt-1 block w-full"
                                value={payForm.data.amount}
                                onChange={(value) => payForm.setData('amount', value)}
                            />
                            <button
                                type="button"
                                onClick={() => payForm.setData('amount', String(outstanding))}
                                className="mt-1 text-[12px] text-mute hover:text-ink"
                            >
                                Isi sisa penuh ({formatRupiah(outstanding)})
                            </button>
                            <InputError message={payForm.errors.amount} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel htmlFor="pay_bank_account_id" value="Rekening Penerima" />
                            <select
                                id="pay_bank_account_id"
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
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                            <InputLabel htmlFor="pay_paid_at" value="Tanggal Terima" />
                            <TextInput
                                id="pay_paid_at"
                                type="date"
                                className="mt-1 block w-full"
                                value={payForm.data.paid_at}
                                onChange={(e) => payForm.setData('paid_at', e.target.value)}
                            />
                            <InputError message={payForm.errors.paid_at} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel htmlFor="pay_notes" value="Keterangan (opsional)" />
                            <TextInput
                                id="pay_notes"
                                className="mt-1 block w-full"
                                value={payForm.data.notes}
                                onChange={(e) => payForm.setData('notes', e.target.value)}
                            />
                        </div>
                    </div>
                    <PrimaryButton disabled={payForm.processing} className="w-full">
                        Simpan Pembayaran
                    </PrimaryButton>
                </form>
            )}
        </div>
    );
}
