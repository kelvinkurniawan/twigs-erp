import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function Dashboard() {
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

            <div className="p-4 sm:p-6 lg:p-8">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                        { label: 'Penjualan Hari Ini', value: 'Rp 0' },
                        { label: 'Pembelian Hari Ini', value: 'Rp 0' },
                        { label: 'Total Produk', value: '0' },
                        { label: 'Stok Menipis', value: '0' },
                    ].map((stat) => (
                        <div
                            key={stat.label}
                            className="rounded-lg bg-canvas-elevated p-6 shadow-card"
                        >
                            <p className="text-[12px] text-mute">
                                {stat.label}
                            </p>
                            <p className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                                {stat.value}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
