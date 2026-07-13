import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import IconButton from '@/Components/IconButton';
import ReceiptPreview from '@/Components/ReceiptPreview';
import { formatDate, formatNumber, formatRupiah } from '@/lib/format';
import { confirmDialog } from '@/lib/swal';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, Pencil, Printer, Trash2 } from 'lucide-react';

export default function Show({ sale, storeProfile }) {
    const destroy = async () => {
        const confirmed = await confirmDialog({
            title: 'Hapus transaksi penjualan ini?',
            text: 'Tindakan ini tidak bisa dibatalkan.',
            confirmText: 'Ya, hapus',
            danger: true,
        });
        if (confirmed) router.delete(route('sales.destroy', sale.id));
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
