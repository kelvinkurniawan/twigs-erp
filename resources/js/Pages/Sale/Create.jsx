import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import CurrencyInput from '@/Components/CurrencyInput';
import IconButton from '@/Components/IconButton';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, router } from '@inertiajs/react';
import { ImageOff, Trash2 } from 'lucide-react';
import { useState } from 'react';

function formatRupiah(value) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(value);
}

function formatNumber(value) {
    return new Intl.NumberFormat('id-ID').format(Number(value));
}

export default function Create({ bankAccounts, customers, salesChannels, finishedGoods }) {
    const defaultChannel = salesChannels.find((c) => c.name === 'Langsung') ?? salesChannels[0];

    const [cart, setCart] = useState([]);
    const [form, setForm] = useState({
        date: new Date().toISOString().slice(0, 10),
        customer_id: '',
        sales_channel_id: defaultChannel?.id ?? '',
        bank_account_id: bankAccounts[0]?.id ?? '',
        fee_total: '',
        payment_mode: 'paid',
        down_payment: '',
        notes: '',
    });
    const [errors, setErrors] = useState({});
    const [processing, setProcessing] = useState(false);

    const cartQuantity = (goodId) => cart.find((c) => c.finished_good_id === goodId)?.quantity ?? 0;

    const addToCart = (good) => {
        if (cartQuantity(good.id) >= good.current_stock) return;

        setCart((prev) => {
            const existing = prev.find((c) => c.finished_good_id === good.id);
            if (existing) {
                return prev.map((c) =>
                    c.finished_good_id === good.id ? { ...c, quantity: c.quantity + 1 } : c
                );
            }
            return [
                ...prev,
                {
                    finished_good_id: good.id,
                    name: good.name,
                    unit: good.unit,
                    current_stock: good.current_stock,
                    avg_cost: good.avg_cost,
                    quantity: 1,
                    sell_unit_price: good.sell_price ?? 0,
                },
            ];
        });
    };

    const updateQuantity = (goodId, quantity) => {
        setCart((prev) =>
            prev.map((c) => {
                if (c.finished_good_id !== goodId) return c;
                const clamped = Math.min(Math.floor(quantity), Math.floor(c.current_stock));
                return { ...c, quantity: clamped };
            })
        );
    };

    const updateUnitPrice = (goodId, price) => {
        setCart((prev) =>
            prev.map((c) => (c.finished_good_id === goodId ? { ...c, sell_unit_price: price } : c))
        );
    };

    const removeFromCart = (goodId) => {
        setCart((prev) => prev.filter((c) => c.finished_good_id !== goodId));
    };

    const lines = cart.map((c) => ({
        ...c,
        sellTotal: c.quantity * c.sell_unit_price,
        hppTotal: c.quantity * c.avg_cost,
    }));
    const grandSellTotal = lines.reduce((sum, l) => sum + l.sellTotal, 0);
    const grandHppTotal = lines.reduce((sum, l) => sum + l.hppTotal, 0);
    const hasZeroPrice = lines.some((l) => l.sell_unit_price <= 0);

    const selectedChannel = salesChannels.find((c) => c.id === Number(form.sales_channel_id));
    const feeRate = Number(selectedChannel?.fee_percentage ?? 0);
    const suggestedFee = (grandSellTotal * feeRate) / 100;
    const feeTotal = Number(form.fee_total) || 0;
    const grandMargin = grandSellTotal - grandHppTotal - feeTotal;

    // yang harus diterima = nilai jual dikurangi potongan channel
    const receivable = grandSellTotal - feeTotal;
    const paidAmount = {
        paid: receivable,
        dp: Math.min(Number(form.down_payment) || 0, receivable),
        credit: 0,
    }[form.payment_mode];
    const outstanding = receivable - paidAmount;

    const submit = (e) => {
        e.preventDefault();
        if (cart.length === 0 || hasZeroPrice) return;

        setProcessing(true);
        router.post(
            route('sales.store'),
            {
                ...form,
                fee_total: feeTotal,
                paid_amount: paidAmount,
                items: cart.map((c) => ({
                    finished_good_id: c.finished_good_id,
                    quantity: c.quantity,
                    sell_unit_price: c.sell_unit_price,
                })),
            },
            {
                onError: (errs) => setErrors(errs),
                onFinish: () => setProcessing(false),
            }
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">
                        Penjualan
                    </p>
                    <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                        Catat Penjualan
                    </h2>
                </div>
            }
        >
            <Head title="Catat Penjualan" />

            <div className="grid grid-cols-1 gap-4 p-4 sm:p-6 lg:grid-cols-3 lg:p-8">
                <div className="lg:col-span-2">
                    {finishedGoods.length === 0 ? (
                        <p className="text-[14px] text-mute">Belum ada barang jadi. Tambahkan dulu di menu Barang Jadi.</p>
                    ) : (
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                            {finishedGoods.map((good) => {
                                const outOfStock = good.current_stock <= 0;
                                const inCart = cartQuantity(good.id);
                                return (
                                    <button
                                        key={good.id}
                                        type="button"
                                        disabled={outOfStock || inCart >= good.current_stock}
                                        onClick={() => addToCart(good)}
                                        className="flex flex-col items-start rounded-lg bg-canvas-elevated p-4 text-left shadow-card transition hover:shadow-none disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        {good.photo_url ? (
                                            <img
                                                src={good.photo_url}
                                                alt=""
                                                className="mb-2 h-20 w-full rounded-md object-cover shadow-border"
                                            />
                                        ) : (
                                            <div className="mb-2 flex h-20 w-full items-center justify-center rounded-md bg-hairline-soft text-faint">
                                                <ImageOff className="h-6 w-6" />
                                            </div>
                                        )}
                                        <p className="text-[14px] font-medium text-ink">{good.name}</p>
                                        <p className="mt-1 text-[16px] font-semibold text-ink">
                                            {good.sell_price ? formatRupiah(good.sell_price) : 'Belum ada harga'}
                                        </p>
                                        <p className="mt-2 text-[12px] text-mute">
                                            Stok: {formatNumber(good.current_stock)} {good.unit}
                                        </p>
                                        {inCart > 0 && (
                                            <p className="mt-1 text-[12px] font-medium text-ink">
                                                Di keranjang: {formatNumber(inCart)}
                                            </p>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                <form onSubmit={submit} className="space-y-4">
                    <div className="rounded-lg bg-canvas-elevated shadow-card">
                        <div className="border-b border-hairline px-4 py-3">
                            <p className="text-[14px] font-semibold text-ink">Keranjang</p>
                        </div>

                        <div className="max-h-80 divide-y divide-hairline overflow-y-auto">
                            {lines.length === 0 && (
                                <p className="px-4 py-6 text-center text-[14px] text-mute">Belum ada item.</p>
                            )}
                            {lines.map((line) => (
                                <div key={line.finished_good_id} className="space-y-2 px-4 py-3">
                                    <div className="flex items-center justify-between">
                                        <p className="text-[14px] font-medium text-ink">{line.name}</p>
                                        <IconButton
                                            icon={Trash2}
                                            label="Hapus"
                                            onClick={() => removeFromCart(line.finished_good_id)}
                                            className="text-error hover:bg-error/10"
                                        />
                                    </div>
                                    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-2">
                                        <div>
                                            <label className="text-[11px] text-mute">Jumlah ({line.unit})</label>
                                            <TextInput
                                                type="text"
                                                inputMode="numeric"
                                                className="mt-1 w-full"
                                                value={formatNumber(line.quantity)}
                                                onChange={(e) =>
                                                    updateQuantity(
                                                        line.finished_good_id,
                                                        Number(e.target.value.replace(/\D/g, '')) || 0
                                                    )
                                                }
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[11px] text-mute">Harga satuan</label>
                                            <CurrencyInput
                                                className="mt-1 w-full"
                                                value={line.sell_unit_price}
                                                onChange={(value) => updateUnitPrice(line.finished_good_id, Number(value) || 0)}
                                            />
                                            {line.sell_unit_price <= 0 && (
                                                <p className="mt-1 text-[11px] text-error">Harga tidak boleh 0.</p>
                                            )}
                                        </div>
                                    </div>
                                    <p className="text-right text-[13px] text-body">
                                        Subtotal: {formatRupiah(line.sellTotal)}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-1 border-t border-hairline px-4 py-3 text-[14px]">
                            <p className="flex justify-between text-ink">
                                <span>Total Jual</span>
                                <span>{formatRupiah(grandSellTotal)}</span>
                            </p>
                            <p className="flex justify-between text-body">
                                <span>HPP</span>
                                <span>{formatRupiah(grandHppTotal)}</span>
                            </p>
                            {feeTotal > 0 && (
                                <p className="flex justify-between text-body">
                                    <span>Potongan Biaya</span>
                                    <span>-{formatRupiah(feeTotal)}</span>
                                </p>
                            )}
                            <p className={`flex justify-between font-semibold ${grandMargin < 0 ? 'text-error' : 'text-ink'}`}>
                                <span>Margin Bersih</span>
                                <span>{formatRupiah(grandMargin)}</span>
                            </p>
                        </div>
                    </div>

                    <div className="space-y-4 rounded-lg bg-canvas-elevated p-4 shadow-card">
                        <div>
                            <InputLabel htmlFor="sales_channel_id" value="Kanal Penjualan" />
                            <select
                                id="sales_channel_id"
                                className="mt-1 block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                                value={form.sales_channel_id}
                                onChange={(e) => setForm({ ...form, sales_channel_id: e.target.value })}
                            >
                                {salesChannels.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                            <InputError message={errors.sales_channel_id} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="fee_total" value="Potongan Biaya (Rp, opsional)" />
                            <CurrencyInput
                                id="fee_total"
                                className="mt-1 block w-full"
                                value={form.fee_total}
                                onChange={(value) => setForm({ ...form, fee_total: value })}
                            />
                            {feeRate > 0 && (
                                <p className="mt-1 text-[12px] text-mute">
                                    Estimasi potongan kanal ini: {formatRupiah(suggestedFee)} ({feeRate}%)
                                </p>
                            )}
                            <InputError message={errors.fee_total} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="customer_id" value="Pelanggan (opsional)" />
                            <select
                                id="customer_id"
                                className="mt-1 block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                                value={form.customer_id}
                                onChange={(e) => setForm({ ...form, customer_id: e.target.value })}
                            >
                                <option value="">Tanpa Pelanggan</option>
                                {customers.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                            <InputError message={errors.customer_id} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel value="Pembayaran" />
                            <div className="mt-1 grid grid-cols-3 gap-1 rounded-md bg-hairline-soft p-1">
                                {[
                                    { key: 'paid', label: 'Lunas' },
                                    { key: 'dp', label: 'DP' },
                                    { key: 'credit', label: 'Hutang' },
                                ].map((mode) => (
                                    <button
                                        key={mode.key}
                                        type="button"
                                        onClick={() => setForm({ ...form, payment_mode: mode.key })}
                                        className={`rounded px-3 py-1.5 text-[13px] font-medium transition ${
                                            form.payment_mode === mode.key
                                                ? 'bg-canvas-elevated text-ink shadow-border'
                                                : 'text-mute hover:text-ink'
                                        }`}
                                    >
                                        {mode.label}
                                    </button>
                                ))}
                            </div>

                            {form.payment_mode === 'dp' && (
                                <CurrencyInput
                                    id="down_payment"
                                    placeholder="Uang muka diterima"
                                    className="mt-2 block w-full"
                                    value={form.down_payment}
                                    onChange={(value) => setForm({ ...form, down_payment: value })}
                                />
                            )}

                            {outstanding > 0 && (
                                <p className="mt-2 text-[12px] leading-[18px] text-mute">
                                    Sisa <span className="text-body">{formatRupiah(outstanding)}</span> jadi piutang
                                    pelanggan. Barangnya tetap keluar dari stok sekarang; pelunasannya dicatat
                                    belakangan di halaman detail penjualan.
                                </p>
                            )}
                            <InputError message={errors.paid_amount} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="bank_account_id" value="Rekening Penerima" />
                            <select
                                id="bank_account_id"
                                className="mt-1 block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                                value={form.bank_account_id}
                                onChange={(e) => setForm({ ...form, bank_account_id: e.target.value })}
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
                            <InputLabel htmlFor="date" value="Tanggal" />
                            <TextInput
                                id="date"
                                type="date"
                                className="mt-1 block w-full"
                                value={form.date}
                                onChange={(e) => setForm({ ...form, date: e.target.value })}
                            />
                            <InputError message={errors.date} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="notes" value="Keterangan (opsional)" />
                            <textarea
                                id="notes"
                                rows={2}
                                className="mt-1 block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                                value={form.notes}
                                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                            />
                            <InputError message={errors.notes} className="mt-1" />
                        </div>

                        <InputError message={errors.items} className="mt-1" />

                        <PrimaryButton disabled={processing || cart.length === 0 || hasZeroPrice} className="w-full">
                            Simpan Transaksi
                        </PrimaryButton>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
