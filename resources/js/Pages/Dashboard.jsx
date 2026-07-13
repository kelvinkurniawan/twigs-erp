import SalesTrendChart from '@/Components/SalesTrendChart';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatDate, formatNumber, formatRupiah } from '@/lib/format';
import { Head, Link } from '@inertiajs/react';

function StatCard({ label, value, danger = false, href }) {
    const content = (
        <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
            <p className="text-[12px] text-mute">{label}</p>
            <p className={`mt-2 text-[28px] font-semibold leading-[36px] tracking-[-1.12px] ${danger ? 'text-error' : 'text-ink'}`}>
                {value}
            </p>
        </div>
    );

    return href ? <Link href={href}>{content}</Link> : content;
}

function lowStockItemHref(item) {
    return item.type === 'finished_good' ? route('finished-goods.show', item.id) : route('raw-materials.index');
}

export default function Dashboard({
    cashTotal,
    salesTotalThisMonth,
    marginThisMonth,
    inventoryValue,
    lowStockCount,
    lowStockItems,
    productionsInProgress,
    productionsUnpaid,
    salesTrend,
    recentSales,
}) {
    return (
        <AuthenticatedLayout
            header={
                <div>
                    <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">
                        Overview
                    </p>
                    <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                        Dashboard
                    </h2>
                </div>
            }
        >
            <Head title="Dashboard" />

            <div className="space-y-6 p-4 sm:p-6 lg:p-8">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard label="Saldo Kas" value={formatRupiah(cashTotal)} href={route('cashflows.index')} />
                    <StatCard label="Penjualan Bulan Ini" value={formatRupiah(salesTotalThisMonth)} href={route('sales.index')} />
                    <StatCard label="Margin Bulan Ini" value={formatRupiah(marginThisMonth)} href={route('sales.index')} />
                    <StatCard label="Nilai Persediaan" value={formatRupiah(inventoryValue)} href={route('balance-sheet.index')} />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <StatCard
                        label="Stok Menipis"
                        value={lowStockCount}
                        danger={lowStockCount > 0}
                        href={route('finished-goods.index')}
                    />
                    <StatCard
                        label="Produksi Sedang Berjalan"
                        value={productionsInProgress}
                        href={route('productions.index')}
                    />
                    <StatCard
                        label="Produksi Belum Dibayar"
                        value={productionsUnpaid}
                        danger={productionsUnpaid > 0}
                        href={route('productions.index')}
                    />
                </div>

                <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                    <h3 className="text-[16px] font-semibold text-ink">Tren Penjualan 30 Hari Terakhir</h3>
                    <div className="mt-4">
                        <SalesTrendChart data={salesTrend} />
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <div className="flex items-center justify-between">
                            <h3 className="text-[16px] font-semibold text-ink">Stok Menipis</h3>
                            <Link href={route('finished-goods.index')} className="text-[13px] text-link hover:underline">
                                Lihat semua
                            </Link>
                        </div>

                        <div className="mt-3 divide-y divide-hairline">
                            {lowStockItems.length === 0 && (
                                <p className="py-3 text-[14px] text-mute">Semua stok masih aman.</p>
                            )}
                            {lowStockItems.map((item) => (
                                <Link
                                    key={`${item.type}-${item.id}`}
                                    href={lowStockItemHref(item)}
                                    className="flex items-center justify-between py-3 text-[14px] hover:bg-hairline-soft"
                                >
                                    <span className="text-ink">
                                        {item.name}
                                        <span className="ml-1.5 text-[11px] uppercase text-faint">
                                            {item.type === 'finished_good' ? 'Barang Jadi' : 'Bahan Mentah'}
                                        </span>
                                    </span>
                                    <span className="text-error">
                                        {formatNumber(item.current_stock)} / min {formatNumber(item.min_stock)} {item.unit}
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <div className="flex items-center justify-between">
                            <h3 className="text-[16px] font-semibold text-ink">Penjualan Terbaru</h3>
                            <Link href={route('sales.index')} className="text-[13px] text-link hover:underline">
                                Lihat semua
                            </Link>
                        </div>

                        <div className="mt-3 divide-y divide-hairline">
                            {recentSales.length === 0 && (
                                <p className="py-3 text-[14px] text-mute">Belum ada penjualan tercatat.</p>
                            )}
                            {recentSales.map((sale) => (
                                <div key={sale.id} className="py-3 text-[14px]">
                                    <div className="flex items-center justify-between">
                                        <span className="text-ink">{formatDate(sale.date)}</span>
                                        <span className="font-medium text-ink">{formatRupiah(sale.sell_total)}</span>
                                    </div>
                                    <p className="mt-1 text-[13px] text-mute">
                                        {sale.items_summary} · {sale.channel}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
