import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatRupiah } from '@/lib/format';
import { Head, router } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';

export default function Index({ bankAccounts }) {
    const totalBalance = bankAccounts.reduce((sum, a) => sum + Number(a.current_balance), 0);

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <p className="font-mono text-[12px] font-medium uppercase tracking-normal text-mute">
                        Keuangan
                    </p>
                    <h2 className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                        Cashflow
                    </h2>
                </div>
            }
        >
            <Head title="Cashflow" />

            <div className="space-y-6 p-4 sm:p-6 lg:p-8">
                <p className="text-[14px] text-mute">
                    Pilih salah satu kas untuk melihat rincian transaksinya. Untuk mencatat transaksi baru, buka
                    modul Modal Usaha, Operasional, atau Lain-lain.
                </p>

                <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                    <p className="text-[12px] text-mute">Total Saldo Semua Kas</p>
                    <p className="mt-2 text-[32px] font-semibold leading-[40px] tracking-[-1.28px] text-ink">
                        {formatRupiah(totalBalance)}
                    </p>
                </div>

                <div className="overflow-hidden rounded-lg bg-canvas-elevated shadow-card">
                    <table className="min-w-full divide-y divide-hairline text-[14px]">
                        <thead className="bg-hairline-soft text-left text-mute">
                            <tr>
                                <th className="px-4 py-3 font-medium">No</th>
                                <th className="px-4 py-3 font-medium">Kas</th>
                                <th className="px-4 py-3 font-medium">Atas Nama</th>
                                <th className="px-4 py-3 font-medium">No Rek</th>
                                <th className="px-4 py-3 text-right font-medium">Saldo</th>
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-hairline">
                            {bankAccounts.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-4 py-6 text-center text-mute">
                                        Belum ada rekening bank.
                                    </td>
                                </tr>
                            )}
                            {bankAccounts.map((account, index) => (
                                <tr
                                    key={account.id}
                                    onClick={() => router.visit(route('cashflows.show', account.id))}
                                    className="cursor-pointer hover:bg-hairline-soft"
                                >
                                    <td className="px-4 py-3 text-mute">{index + 1}</td>
                                    <td className="px-4 py-3 text-ink">{account.bank_name}</td>
                                    <td className="px-4 py-3 text-body">{account.account_holder}</td>
                                    <td className="px-4 py-3 text-body">{account.account_number}</td>
                                    <td className="px-4 py-3 text-right font-medium text-ink">
                                        {formatRupiah(account.current_balance)}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <ChevronRight className="ml-auto h-4 w-4 text-faint" />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
