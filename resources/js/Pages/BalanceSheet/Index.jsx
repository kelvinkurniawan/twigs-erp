import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

function formatRupiah(value) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(value);
}

export default function Index({ assetGroups, totalAssets, totalCapital, retainedEarnings }) {
    return (
        <AuthenticatedLayout
            header={
                <div>
                    <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">
                        Keuangan
                    </p>
                    <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                        Neraca Keuangan
                    </h2>
                </div>
            }
        >
            <Head title="Neraca Keuangan" />

            <div className="p-4 sm:p-6 lg:p-8">
                <p className="mb-6 text-[14px] text-mute">
                    Dihitung dari saldo rekening bank, nilai persediaan (stok x HPP rata-rata), dan modal usaha yang
                    tercatat. Belum mencakup kewajiban (utang) — tambahkan modul kewajiban bila diperlukan pelaporan
                    yang lebih lengkap.
                </p>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <h3 className="text-[20px] font-semibold leading-[28px] tracking-[-0.4px] text-ink">
                            Aset
                        </h3>

                        <div className="mt-4 space-y-4">
                            {assetGroups.map((group) => (
                                <div key={group.name}>
                                    <div className="flex justify-between text-[14px] font-semibold text-ink">
                                        <span>{group.name}</span>
                                        <span>{formatRupiah(group.total)}</span>
                                    </div>
                                    <div className="mt-1 divide-y divide-hairline border-t border-hairline">
                                        {group.items.length === 0 && (
                                            <p className="py-2 pl-4 text-[13px] text-mute">Belum ada data.</p>
                                        )}
                                        {group.items.map((item) => (
                                            <div key={item.name} className="flex justify-between py-2 pl-4 text-[14px]">
                                                <span className="text-body">{item.name}</span>
                                                <span className="text-body">{formatRupiah(item.balance)}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-2 flex justify-between border-t border-ink pt-4 text-[16px] font-semibold text-ink">
                            <span>Total Aset</span>
                            <span>{formatRupiah(totalAssets)}</span>
                        </div>
                    </div>

                    <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                        <h3 className="text-[20px] font-semibold leading-[28px] tracking-[-0.4px] text-ink">
                            Modal &amp; Kewajiban
                        </h3>

                        <div className="mt-4 divide-y divide-hairline">
                            <div className="flex justify-between py-3 text-[14px]">
                                <span className="text-body">Modal Usaha</span>
                                <span className="text-ink">{formatRupiah(totalCapital)}</span>
                            </div>
                            <div className="flex justify-between py-3 text-[14px]">
                                <span className="text-body">Laba Ditahan (Arus Kas)</span>
                                <span className="text-ink">{formatRupiah(retainedEarnings)}</span>
                            </div>
                        </div>

                        <div className="mt-2 flex justify-between border-t border-ink pt-4 text-[16px] font-semibold text-ink">
                            <span>Total Modal &amp; Kewajiban</span>
                            <span>{formatRupiah(totalCapital + retainedEarnings)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
