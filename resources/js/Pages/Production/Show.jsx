import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import CurrencyInput from "@/Components/CurrencyInput";
import IconButton from "@/Components/IconButton";
import InputError from "@/Components/InputError";
import InputLabel from "@/Components/InputLabel";
import PrimaryButton from "@/Components/PrimaryButton";
import ProductionStatusBadge, {
    PaymentBadge,
} from "@/Components/ProductionStatusBadge";
import TextInput from "@/Components/TextInput";
import { formatDate, formatNumber, formatRupiah } from "@/lib/format";
import { confirmDialog } from "@/lib/swal";
import { Head, Link, useForm, router } from "@inertiajs/react";
import { ArrowLeft, ArrowRight, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

const emptyRow = () => ({
    finished_good_id: "",
    quantity_produced: "",
    vendor_cost: "",
});

export default function Show({ production, bankAccounts, finishedGoods }) {
    const [editingQuantity, setEditingQuantity] = useState(false);
    const [editingPaymentId, setEditingPaymentId] = useState(null);

    const breakdownById = Object.fromEntries(
        production.cost_breakdown.map((row) => [row.item_id, row]),
    );

    const outputSummary =
        production.items.length > 0
            ? production.items.map((item) => item.finished_good.name).join(", ")
            : production.raw_material.name;

    // baris yang sudah ada dipakai sebagai isian awal — produksi yang dibuat sebelum fitur
    // multi barang jadi punya satu baris rencana hasil backfill
    const initialItems = () =>
        production.items.length > 0
            ? production.items.map((item) => ({
                  finished_good_id: String(item.finished_good_id),
                  quantity_produced: item.quantity_produced ?? "",
                  vendor_cost: item.vendor_cost ?? "",
              }))
            : [emptyRow()];

    const destroy = async () => {
        const confirmed = await confirmDialog({
            title: "Hapus catatan produksi?",
            text: "Tindakan ini tidak bisa dibatalkan.",
            confirmText: "Ya, hapus",
            danger: true,
        });
        if (confirmed)
            router.delete(route("productions.destroy", production.id));
    };

    const cancel = async () => {
        const confirmed = await confirmDialog({
            title: "Batalkan produksi ini?",
            text: "Bahan mentah yang sudah terpakai tidak otomatis dikembalikan ke stok.",
            confirmText: "Ya, batalkan",
            danger: true,
        });
        if (confirmed) router.patch(route("productions.cancel", production.id));
    };

    const totalPaid = production.payments.reduce(
        (sum, p) => sum + Number(p.amount),
        0,
    );

    const completeForm = useForm({
        items: initialItems(),
        completed_at: new Date().toISOString().slice(0, 10),
    });

    const submitComplete = async (e) => {
        e.preventDefault();

        const confirmed = await confirmDialog({
            title: "Tandai produksi selesai?",
            text:
                `Pastikan semua pembayaran sudah diinput dengan benar. Total dibayar saat ini: ${formatRupiah(totalPaid)}. ` +
                `Setelah ditandai selesai, semua barang jadi di daftar hasil akan langsung masuk stok dan HPP-nya ` +
                `dihitung dari total pembayaran ini — pembayaran yang menyusul setelahnya akan tetap menaikkan HPP, ` +
                `tapi stok yang sudah masuk tidak dihitung ulang. Bobot kategori juga dibekukan saat ini.`,
            confirmText: "Ya, tandai selesai",
        });

        if (!confirmed) return;

        completeForm.patch(route("productions.complete", production.id));
    };

    const quantityForm = useForm({
        items: initialItems(),
        completed_at: production.completed_at?.slice(0, 10) ?? "",
    });

    const submitQuantity = (e) => {
        e.preventDefault();
        quantityForm.patch(route("productions.update", production.id), {
            onSuccess: () => setEditingQuantity(false),
        });
    };

    const payForm = useForm({
        bank_account_id: bankAccounts[0]?.id ?? "",
        amount: "",
        paid_at: new Date().toISOString().slice(0, 10),
        notes: "",
    });

    const submitPay = (e) => {
        e.preventDefault();
        payForm.post(route("productions.payments.store", production.id), {
            onSuccess: () => payForm.reset("amount", "notes"),
        });
    };

    const editPaymentForm = useForm({
        bank_account_id: "",
        amount: "",
        paid_at: "",
        notes: "",
    });

    const startEditPayment = (payment) => {
        editPaymentForm.setData({
            bank_account_id: payment.bank_account_id,
            amount: payment.amount,
            paid_at: payment.paid_at?.slice(0, 10) ?? "",
            notes: payment.notes ?? "",
        });
        setEditingPaymentId(payment.id);
    };

    const submitEditPayment = (e, payment) => {
        e.preventDefault();
        editPaymentForm.patch(
            route("productions.payments.update", [production.id, payment.id]),
            {
                onSuccess: () => setEditingPaymentId(null),
            },
        );
    };

    const deletePayment = async (payment) => {
        const confirmed = await confirmDialog({
            title: "Hapus pembayaran ini?",
            text: "Catatan cashflow terkait juga akan ikut terhapus.",
            confirmText: "Ya, hapus",
            danger: true,
        });
        if (confirmed)
            router.delete(
                route("productions.payments.destroy", [
                    production.id,
                    payment.id,
                ]),
            );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <Link
                            href={route("productions.index")}
                            className="mb-2 inline-flex items-center gap-1 text-[13px] text-mute hover:text-ink"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            Kembali ke Produksi
                        </Link>
                        <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">
                            Detail Produksi
                        </p>
                        <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                            {outputSummary}
                        </h2>
                    </div>
                    <IconButton
                        icon={Trash2}
                        label="Hapus"
                        onClick={destroy}
                        className="text-error hover:bg-error/10"
                    />
                </div>
            }
        >
            <Head title={`Produksi — ${outputSummary}`} />

            <div className="grid grid-cols-1 gap-4 p-4 sm:p-6 lg:grid-cols-3 lg:p-8">
                <div className="space-y-4 lg:col-span-2">
                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <div className="flex items-center justify-between">
                            <p className="font-mono text-[11px] font-medium uppercase tracking-normal text-faint">
                                Konversi
                            </p>
                            <div className="flex items-center gap-2">
                                {production.status === "completed" &&
                                    !editingQuantity && (
                                        <IconButton
                                            icon={Pencil}
                                            label="Edit hasil jadi"
                                            onClick={() => {
                                                quantityForm.setData({
                                                    items: initialItems(),
                                                    completed_at:
                                                        production.completed_at?.slice(
                                                            0,
                                                            10,
                                                        ) ?? "",
                                                });
                                                setEditingQuantity(true);
                                            }}
                                            className="text-mute hover:bg-hairline-soft hover:text-ink"
                                        />
                                    )}
                                <ProductionStatusBadge
                                    production={production}
                                />
                            </div>
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-3 text-[16px] text-ink">
                            <span>
                                {formatNumber(production.quantity_used)}{" "}
                                {production.raw_material.unit}{" "}
                                {production.raw_material.name}
                            </span>
                            <ArrowRight className="h-4 w-4 flex-shrink-0 text-faint" />
                            <span className="font-medium">
                                {production.items.length === 0
                                    ? "Hasil belum ditentukan"
                                    : `${production.items.length} jenis barang jadi`}
                            </span>
                        </div>

                        {production.items.length > 0 && !editingQuantity && (
                            <div className="mt-4 overflow-x-auto border-t border-hairline pt-4">
                                <table className="min-w-full text-[13px]">
                                    <thead className="text-left text-mute">
                                        <tr>
                                            <th className="pb-2 pr-3 font-medium">
                                                Barang Jadi
                                            </th>
                                            <th className="px-3 pb-2 text-right font-medium">
                                                Jumlah
                                            </th>
                                            <th className="px-3 pb-2 text-right font-medium">
                                                Bobot
                                            </th>
                                            <th className="px-3 pb-2 text-right font-medium">
                                                Biaya Bahan
                                            </th>
                                            <th className="px-3 pb-2 text-right font-medium">
                                                Biaya Jasa
                                            </th>
                                            <th className="pb-2 pl-3 text-right font-medium">
                                                HPP/unit
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-hairline">
                                        {production.items.map((item) => {
                                            const alloc =
                                                breakdownById[item.id];

                                            return (
                                                <tr key={item.id}>
                                                    <td className="py-2 pr-3 text-ink">
                                                        {
                                                            item.finished_good
                                                                .name
                                                        }
                                                    </td>
                                                    <td className="px-3 py-2 text-right text-ink">
                                                        {item.quantity_produced
                                                            ? `${formatNumber(item.quantity_produced)} ${item.finished_good.unit}`
                                                            : "-"}
                                                    </td>
                                                    <td className="px-3 py-2 text-right font-mono text-body">
                                                        {formatNumber(
                                                            item.weight,
                                                        )}
                                                    </td>
                                                    <td className="px-3 py-2 text-right text-body">
                                                        {formatRupiah(
                                                            alloc?.material_cost ??
                                                                0,
                                                        )}
                                                    </td>
                                                    <td className="px-3 py-2 text-right text-body">
                                                        {formatRupiah(
                                                            alloc?.conversion_cost ??
                                                                0,
                                                        )}
                                                    </td>
                                                    <td className="py-2 pl-3 text-right font-medium text-ink">
                                                        {alloc?.cost_per_unit !=
                                                        null
                                                            ? formatRupiah(
                                                                  alloc.cost_per_unit,
                                                              )
                                                            : "-"}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {editingQuantity && (
                            <form
                                onSubmit={submitQuantity}
                                className="mt-4 space-y-4 border-t border-hairline pt-4"
                            >
                                <OutputRows
                                    form={quantityForm}
                                    idPrefix="edit"
                                    finishedGoods={finishedGoods}
                                    materialCostTotal={Number(
                                        production.material_cost_total,
                                    )}
                                    totalPaid={totalPaid}
                                />

                                <div>
                                    <InputLabel
                                        htmlFor="edit_completed_at"
                                        value="Tanggal Selesai"
                                    />
                                    <TextInput
                                        id="edit_completed_at"
                                        type="date"
                                        className="mt-1 block w-full"
                                        value={quantityForm.data.completed_at}
                                        onChange={(e) =>
                                            quantityForm.setData(
                                                "completed_at",
                                                e.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={
                                            quantityForm.errors.completed_at
                                        }
                                        className="mt-1"
                                    />
                                </div>

                                <div className="flex gap-2">
                                    <PrimaryButton
                                        disabled={quantityForm.processing}
                                    >
                                        Simpan
                                    </PrimaryButton>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setEditingQuantity(false)
                                        }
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
                                <dd className="mt-1 text-ink">
                                    {production.production_vendor?.name ??
                                        "Internal"}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-mute">Tanggal Mulai</dt>
                                <dd className="mt-1 text-ink">
                                    {formatDate(production.date)}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-mute">Tanggal Selesai</dt>
                                <dd className="mt-1 text-ink">
                                    {production.completed_at
                                        ? formatDate(production.completed_at)
                                        : "-"}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-mute">Biaya Bahan</dt>
                                <dd className="mt-1 text-ink">
                                    {formatRupiah(
                                        production.material_cost_total,
                                    )}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-mute">
                                    Biaya Produksi (= total dibayar)
                                </dt>
                                <dd className="mt-1 text-ink">
                                    {formatRupiah(totalPaid)}
                                </dd>
                            </div>
                            {production.agreed_vendor_cost !== null && (
                                <>
                                    <div>
                                        <dt className="text-mute">
                                            Estimasi Biaya Vendor (utang, bukan
                                            HPP)
                                        </dt>
                                        <dd className="mt-1 text-ink">
                                            {formatRupiah(
                                                production.agreed_vendor_cost,
                                            )}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-mute">
                                            Sisa Utang ke Vendor
                                        </dt>
                                        <dd className="mt-1 font-medium text-ink">
                                            {formatRupiah(
                                                production.status ===
                                                    "cancelled"
                                                    ? 0
                                                    : Math.max(
                                                          0,
                                                          production.agreed_vendor_cost -
                                                              totalPaid,
                                                      ),
                                            )}
                                        </dd>
                                    </div>
                                </>
                            )}
                        </dl>

                        {production.notes && (
                            <div className="mt-4 border-t border-hairline pt-4 text-[14px]">
                                <p className="text-mute">Keterangan</p>
                                <p className="mt-1 text-ink">
                                    {production.notes}
                                </p>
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
                            <p className="mt-1 font-medium text-ink">
                                {formatRupiah(totalPaid)}
                            </p>
                            <p className="mt-1 text-[12px] leading-[18px] text-mute">
                                Uang yang benar-benar keluar dari rekening.
                                Total inilah yang jadi biaya jasa di HPP — lalu
                                dibagi ke tiap barang jadi sesuai bobot, atau
                                sesuai kesepakatan jasa per baris kalau diisi.
                            </p>
                        </div>

                        {production.payments.length > 0 && (
                            <div className="mt-4 divide-y divide-hairline border-t border-hairline">
                                {production.payments.map((payment) =>
                                    editingPaymentId === payment.id ? (
                                        <form
                                            key={payment.id}
                                            onSubmit={(e) =>
                                                submitEditPayment(e, payment)
                                            }
                                            className="space-y-4 py-4"
                                        >
                                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                                <div>
                                                    <InputLabel
                                                        htmlFor={`edit_amount_${payment.id}`}
                                                        value="Jumlah (Rp)"
                                                    />
                                                    <CurrencyInput
                                                        id={`edit_amount_${payment.id}`}
                                                        className="mt-1 block w-full"
                                                        value={
                                                            editPaymentForm.data
                                                                .amount
                                                        }
                                                        onChange={(value) =>
                                                            editPaymentForm.setData(
                                                                "amount",
                                                                value,
                                                            )
                                                        }
                                                    />
                                                    <InputError
                                                        message={
                                                            editPaymentForm
                                                                .errors.amount
                                                        }
                                                        className="mt-1"
                                                    />
                                                </div>

                                                <div>
                                                    <InputLabel
                                                        htmlFor={`edit_bank_account_id_${payment.id}`}
                                                        value="Rekening Sumber"
                                                    />
                                                    <select
                                                        id={`edit_bank_account_id_${payment.id}`}
                                                        className="mt-1 block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                                                        value={
                                                            editPaymentForm.data
                                                                .bank_account_id
                                                        }
                                                        onChange={(e) =>
                                                            editPaymentForm.setData(
                                                                "bank_account_id",
                                                                e.target.value,
                                                            )
                                                        }
                                                    >
                                                        {bankAccounts.map(
                                                            (a) => (
                                                                <option
                                                                    key={a.id}
                                                                    value={a.id}
                                                                >
                                                                    {
                                                                        a.bank_name
                                                                    }
                                                                </option>
                                                            ),
                                                        )}
                                                    </select>
                                                    <InputError
                                                        message={
                                                            editPaymentForm
                                                                .errors
                                                                .bank_account_id
                                                        }
                                                        className="mt-1"
                                                    />
                                                </div>
                                            </div>

                                            <div>
                                                <InputLabel
                                                    htmlFor={`edit_paid_at_${payment.id}`}
                                                    value="Tanggal Bayar"
                                                />
                                                <TextInput
                                                    id={`edit_paid_at_${payment.id}`}
                                                    type="date"
                                                    className="mt-1 block w-full"
                                                    value={
                                                        editPaymentForm.data
                                                            .paid_at
                                                    }
                                                    onChange={(e) =>
                                                        editPaymentForm.setData(
                                                            "paid_at",
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                                <InputError
                                                    message={
                                                        editPaymentForm.errors
                                                            .paid_at
                                                    }
                                                    className="mt-1"
                                                />
                                            </div>

                                            <div>
                                                <InputLabel
                                                    htmlFor={`edit_notes_${payment.id}`}
                                                    value="Keterangan (opsional)"
                                                />
                                                <TextInput
                                                    id={`edit_notes_${payment.id}`}
                                                    className="mt-1 block w-full"
                                                    value={
                                                        editPaymentForm.data
                                                            .notes
                                                    }
                                                    onChange={(e) =>
                                                        editPaymentForm.setData(
                                                            "notes",
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                                <InputError
                                                    message={
                                                        editPaymentForm.errors
                                                            .notes
                                                    }
                                                    className="mt-1"
                                                />
                                            </div>

                                            <div className="flex gap-2">
                                                <PrimaryButton
                                                    disabled={
                                                        editPaymentForm.processing
                                                    }
                                                >
                                                    Simpan
                                                </PrimaryButton>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setEditingPaymentId(
                                                            null,
                                                        )
                                                    }
                                                    className="rounded-md px-4 py-2 text-[14px] font-medium text-body hover:bg-hairline-soft"
                                                >
                                                    Batal
                                                </button>
                                            </div>
                                        </form>
                                    ) : (
                                        <div
                                            key={payment.id}
                                            className="flex items-center justify-between py-3 text-[14px]"
                                        >
                                            <div>
                                                <p className="text-ink">
                                                    {formatRupiah(
                                                        payment.amount,
                                                    )}
                                                </p>
                                                <p className="text-mute">
                                                    {formatDate(
                                                        payment.paid_at,
                                                    )}{" "}
                                                    ·{" "}
                                                    {
                                                        payment.bank_account
                                                            .bank_name
                                                    }
                                                    {payment.notes
                                                        ? ` · ${payment.notes}`
                                                        : ""}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <IconButton
                                                    icon={Pencil}
                                                    label="Edit pembayaran"
                                                    onClick={() =>
                                                        startEditPayment(
                                                            payment,
                                                        )
                                                    }
                                                    className="text-mute hover:bg-hairline-soft hover:text-ink"
                                                />
                                                <IconButton
                                                    icon={Trash2}
                                                    label="Hapus pembayaran"
                                                    onClick={() =>
                                                        deletePayment(payment)
                                                    }
                                                    className="text-error hover:bg-error/10"
                                                />
                                            </div>
                                        </div>
                                    ),
                                )}
                            </div>
                        )}

                        {production.status !== "cancelled" &&
                            totalPaid <= 0 && (
                                <form
                                    onSubmit={submitPay}
                                    className="mt-4 space-y-4 border-t border-hairline pt-4"
                                >
                                    <p className="font-mono text-[11px] font-medium uppercase tracking-normal text-faint">
                                        Catat Pembayaran Baru
                                    </p>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div>
                                            <InputLabel
                                                htmlFor="amount"
                                                value="Jumlah (Rp)"
                                            />
                                            <CurrencyInput
                                                id="amount"
                                                className="mt-1 block w-full"
                                                value={payForm.data.amount}
                                                onChange={(value) =>
                                                    payForm.setData(
                                                        "amount",
                                                        value,
                                                    )
                                                }
                                            />
                                            <InputError
                                                message={payForm.errors.amount}
                                                className="mt-1"
                                            />
                                        </div>

                                        <div>
                                            <InputLabel
                                                htmlFor="bank_account_id"
                                                value="Rekening Sumber"
                                            />
                                            <select
                                                id="bank_account_id"
                                                className="mt-1 block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                                                value={
                                                    payForm.data.bank_account_id
                                                }
                                                onChange={(e) =>
                                                    payForm.setData(
                                                        "bank_account_id",
                                                        e.target.value,
                                                    )
                                                }
                                            >
                                                {bankAccounts.map((a) => (
                                                    <option
                                                        key={a.id}
                                                        value={a.id}
                                                    >
                                                        {a.bank_name}
                                                    </option>
                                                ))}
                                            </select>
                                            <InputError
                                                message={
                                                    payForm.errors
                                                        .bank_account_id
                                                }
                                                className="mt-1"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <InputLabel
                                            htmlFor="paid_at"
                                            value="Tanggal Bayar"
                                        />
                                        <TextInput
                                            id="paid_at"
                                            type="date"
                                            className="mt-1 block w-full"
                                            value={payForm.data.paid_at}
                                            onChange={(e) =>
                                                payForm.setData(
                                                    "paid_at",
                                                    e.target.value,
                                                )
                                            }
                                        />
                                        <InputError
                                            message={payForm.errors.paid_at}
                                            className="mt-1"
                                        />
                                    </div>

                                    <div>
                                        <InputLabel
                                            htmlFor="payment_notes"
                                            value="Keterangan (opsional, mis. DP, Termin 1)"
                                        />
                                        <TextInput
                                            id="payment_notes"
                                            className="mt-1 block w-full"
                                            value={payForm.data.notes}
                                            onChange={(e) =>
                                                payForm.setData(
                                                    "notes",
                                                    e.target.value,
                                                )
                                            }
                                        />
                                        <InputError
                                            message={payForm.errors.notes}
                                            className="mt-1"
                                        />
                                    </div>

                                    <PrimaryButton
                                        disabled={payForm.processing}
                                        className="w-full"
                                    >
                                        Simpan Pembayaran
                                    </PrimaryButton>
                                </form>
                            )}
                    </div>
                </div>

                <div className="space-y-4">
                    {production.status === "in_progress" && (
                        <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                            <p className="font-mono text-[11px] font-medium uppercase tracking-normal text-faint">
                                Selesaikan Produksi
                            </p>
                            <form
                                onSubmit={submitComplete}
                                className="mt-3 space-y-4"
                            >
                                <OutputRows
                                    form={completeForm}
                                    idPrefix="complete"
                                    finishedGoods={finishedGoods}
                                    materialCostTotal={Number(
                                        production.material_cost_total,
                                    )}
                                    totalPaid={totalPaid}
                                />

                                <div>
                                    <InputLabel
                                        htmlFor="completed_at"
                                        value="Tanggal Selesai"
                                    />
                                    <TextInput
                                        id="completed_at"
                                        type="date"
                                        className="mt-1 block w-full"
                                        value={completeForm.data.completed_at}
                                        onChange={(e) =>
                                            completeForm.setData(
                                                "completed_at",
                                                e.target.value,
                                            )
                                        }
                                    />
                                    <InputError
                                        message={
                                            completeForm.errors.completed_at
                                        }
                                        className="mt-1"
                                    />
                                </div>

                                <p className="text-[12px] text-mute">
                                    Biaya jasa per baris hanya dipakai sebagai
                                    pembanding antar baris — yang dibagi tetap
                                    total pembayaran yang benar-benar dicatat.
                                </p>

                                <PrimaryButton
                                    disabled={completeForm.processing}
                                    className="w-full"
                                >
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

function OutputRows({
    form,
    idPrefix,
    finishedGoods,
    materialCostTotal,
    totalPaid,
}) {
    const items = form.data.items;
    const setItems = (next) => form.setData("items", next);
    const goodOf = (row) =>
        finishedGoods.find((g) => g.id === Number(row.finished_good_id));

    const updateRow = (index, key, value) =>
        setItems(
            items.map((row, i) =>
                i === index ? { ...row, [key]: value } : row,
            ),
        );

    // Cerminan Production::costBreakdown() di sisi server — dipakai untuk preview sebelum submit.
    const weightTotals = items.map(
        (row) =>
            (Number(row.quantity_produced) || 0) * (goodOf(row)?.weight ?? 1),
    );
    const weightBase = weightTotals.reduce((sum, w) => sum + w, 0);
    const vendorBase = items.reduce(
        (sum, row) => sum + (Number(row.vendor_cost) || 0),
        0,
    );

    const preview = items.map((row, index) => {
        const materialShare =
            weightBase > 0 ? weightTotals[index] / weightBase : 0;
        const vendorShare =
            vendorBase > 0
                ? (Number(row.vendor_cost) || 0) / vendorBase
                : materialShare;
        const total =
            materialCostTotal * materialShare + totalPaid * vendorShare;
        const quantity = Number(row.quantity_produced) || 0;

        return {
            share: materialShare,
            costPerUnit: quantity > 0 ? total / quantity : null,
        };
    });

    return (
        <div className="space-y-3">
            <p className="font-mono text-[11px] font-medium uppercase tracking-normal text-faint">
                Barang Jadi Yang Dihasilkan
            </p>

            {items.map((row, index) => (
                <div
                    key={index}
                    className="space-y-2 rounded-md bg-hairline-soft p-3"
                >
                    <p className="font-mono text-[10px] font-medium uppercase tracking-normal text-faint">
                        Baris {index + 1}
                    </p>
                    <div className="flex items-start gap-2">
                        <select
                            id={`${idPrefix}_finished_good_id_${index}`}
                            className="block w-full rounded-md border-0 bg-canvas-elevated px-3 py-2 text-[14px] text-ink shadow-border focus:ring-2 focus:ring-ink"
                            value={row.finished_good_id}
                            onChange={(e) =>
                                updateRow(
                                    index,
                                    "finished_good_id",
                                    e.target.value,
                                )
                            }
                        >
                            <option value="">Pilih barang jadi...</option>
                            {finishedGoods.map((good) => (
                                <option key={good.id} value={good.id}>
                                    {good.name}
                                </option>
                            ))}
                        </select>
                        {items.length > 1 && (
                            <IconButton
                                icon={Trash2}
                                label="Hapus baris"
                                onClick={() =>
                                    setItems(
                                        items.filter((_, i) => i !== index),
                                    )
                                }
                                className="mt-0.5 flex-shrink-0 text-error hover:bg-error/10"
                            />
                        )}
                    </div>
                    <InputError
                        message={form.errors[`items.${index}.finished_good_id`]}
                    />

                    <div className="grid grid-cols-2 gap-2">
                        <div>
                            <InputLabel
                                htmlFor={`${idPrefix}_quantity_produced_${index}`}
                                value={`Jumlah (${goodOf(row)?.unit ?? "unit"})`}
                            />
                            <TextInput
                                id={`${idPrefix}_quantity_produced_${index}`}
                                type="number"
                                step="0.01"
                                className="mt-1 block w-full"
                                value={row.quantity_produced}
                                onChange={(e) =>
                                    updateRow(
                                        index,
                                        "quantity_produced",
                                        e.target.value,
                                    )
                                }
                            />
                            <InputError
                                message={
                                    form.errors[
                                        `items.${index}.quantity_produced`
                                    ]
                                }
                                className="mt-1"
                            />
                        </div>
                        <div>
                            <InputLabel
                                htmlFor={`${idPrefix}_vendor_cost_${index}`}
                                value="Jasa"
                            />
                            <CurrencyInput
                                id={`${idPrefix}_vendor_cost_${index}`}
                                className="mt-1 block w-full"
                                value={row.vendor_cost}
                                onChange={(value) =>
                                    updateRow(index, "vendor_cost", value)
                                }
                            />
                            <InputError
                                message={
                                    form.errors[`items.${index}.vendor_cost`]
                                }
                                className="mt-1"
                            />
                        </div>
                    </div>

                    {preview[index].costPerUnit !== null && (
                        <p className="text-[12px] text-mute">
                            Porsi bahan{" "}
                            {(preview[index].share * 100).toFixed(1)}% · HPP{" "}
                            {formatRupiah(preview[index].costPerUnit)} /{" "}
                            {goodOf(row)?.unit ?? "unit"}
                        </p>
                    )}
                </div>
            ))}

            <InputError message={form.errors.items} />

            <div className="rounded-md border border-hairline p-3 text-[12px] leading-[18px] text-mute">
                <p>
                    <span className="text-body">Kesepakatan jasa</span> di atas
                    bukan uang keluar — cuma pembanding antar baris, buat
                    menentukan baris mana yang menyerap biaya jasa lebih besar.
                    Yang benar-benar masuk HPP adalah{" "}
                    <span className="text-body">total pembayaran</span> yang
                    kamu catat di panel Riwayat Pembayaran.
                </p>
                {vendorBase > 0 ? (
                    <p className="mt-2">
                        Kesepakatan terisi {formatRupiah(vendorBase)} · sudah
                        dibayar {formatRupiah(totalPaid)}
                        {Math.abs(vendorBase - totalPaid) < 1
                            ? " — cocok, jadi biaya jasa tiap baris persis sesuai angka di atas."
                            : `, jadi yang dibagi ke baris tetap ${formatRupiah(totalPaid)} dengan perbandingan yang sama.`}
                    </p>
                ) : (
                    <p className="mt-2">
                        Dibiarkan kosong: biaya jasa dibagi mengikuti porsi
                        bobot, sama seperti biaya bahan.
                    </p>
                )}
            </div>

            <button
                type="button"
                onClick={() => setItems([...items, emptyRow()])}
                className="inline-flex items-center gap-1 text-[13px] font-medium text-body hover:text-ink"
            >
                <Plus className="h-3.5 w-3.5" />
                Tambah barang jadi
            </button>
        </div>
    );
}
