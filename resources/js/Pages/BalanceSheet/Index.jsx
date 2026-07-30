import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Modal from '@/Components/Modal';
import SecondaryButton from '@/Components/SecondaryButton';
import { Head } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';
import { useState } from 'react';

function formatRupiah(value) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(value);
}

/** Baris neraca — bisa diklik selama ada rinciannya. */
function Row({ item, onOpen }) {
    if ((item.details?.length ?? 0) === 0) {
        return (
            <div className="flex justify-between py-2 pl-4 text-[14px]">
                <span className="text-body">{item.name}</span>
                <span className="text-body">{formatRupiah(item.balance)}</span>
            </div>
        );
    }

    return (
        <button
            type="button"
            onClick={() => onOpen(item)}
            className="flex w-full items-center justify-between gap-2 rounded py-2 pl-4 pr-1 text-left text-[14px] transition hover:bg-hairline-soft"
        >
            <span className="flex items-center gap-1 text-body">
                {item.name}
                <ChevronRight className="h-3.5 w-3.5 text-faint" />
            </span>
            <span className="text-body">{formatRupiah(item.balance)}</span>
        </button>
    );
}

export default function Index({
    assetGroups,
    totalAssets,
    liabilityGroups,
    totalLiabilities,
    equityItems,
    totalCapital,
    retainedEarnings,
}) {
    const [detail, setDetail] = useState(null);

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

            <Modal show={detail !== null} onClose={() => setDetail(null)}>
                {detail && (
                    <div className="bg-canvas-elevated p-6">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="font-mono text-[11px] font-medium uppercase tracking-normal text-faint">
                                    Rincian
                                </p>
                                <h3 className="mt-1 text-[20px] font-semibold leading-[28px] tracking-[-0.4px] text-ink">
                                    {detail.name}
                                </h3>
                            </div>
                            <p className="flex-shrink-0 text-[20px] font-semibold tracking-[-0.4px] text-ink">
                                {formatRupiah(detail.balance)}
                            </p>
                        </div>

                        <div className="mt-4 max-h-[60vh] divide-y divide-hairline overflow-y-auto border-t border-hairline">
                            {detail.details.map((row, index) => (
                                <div key={index} className="flex items-start justify-between gap-4 py-3 text-[14px]">
                                    <div className="min-w-0">
                                        <p className="text-ink">{row.name}</p>
                                        {row.note && (
                                            <p className="mt-0.5 text-[12px] leading-[18px] text-mute">{row.note}</p>
                                        )}
                                    </div>
                                    <p className="flex-shrink-0 tabular-nums text-ink">{formatRupiah(row.value)}</p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-4 flex justify-end">
                            <SecondaryButton onClick={() => setDetail(null)}>Tutup</SecondaryButton>
                        </div>
                    </div>
                )}
            </Modal>

            <div className="p-4 sm:p-6 lg:p-8">
                <p className="mb-6 text-[14px] text-mute">
                    Dasar kas: persediaan dinilai dari biaya yang benar-benar masuk dikurangi HPP yang sudah
                    dibebankan, dan biaya jasa produksi diakui sebesar uang yang sudah dibayar. Karena itu Laba
                    Ditahan di sini selalu sama dengan Laba Bersih di Laba Rugi. Klik baris mana pun untuk
                    melihat rinciannya.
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
                                            <Row key={item.name} item={item} onOpen={setDetail} />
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

                    <div className="space-y-6">
                        <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                            <h3 className="text-[20px] font-semibold leading-[28px] tracking-[-0.4px] text-ink">
                                Kewajiban
                            </h3>

                            <div className="mt-4 space-y-4">
                                {liabilityGroups.map((group) => (
                                    <div key={group.name}>
                                        <div className="flex justify-between text-[14px] font-semibold text-ink">
                                            <span>{group.name}</span>
                                            <span>{formatRupiah(group.total)}</span>
                                        </div>
                                        <div className="mt-1 divide-y divide-hairline border-t border-hairline">
                                            {group.items.map((item) => (
                                                <Row key={item.name} item={item} onOpen={setDetail} />
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-2 flex justify-between border-t border-ink pt-4 text-[16px] font-semibold text-ink">
                                <span>Total Kewajiban</span>
                                <span>{formatRupiah(totalLiabilities)}</span>
                            </div>
                        </div>

                        <div className="rounded-lg bg-canvas-elevated p-6 shadow-card">
                            <h3 className="text-[20px] font-semibold leading-[28px] tracking-[-0.4px] text-ink">
                                Modal
                            </h3>

                            <div className="mt-4 divide-y divide-hairline">
                                {equityItems.map((item) => (
                                    <Row key={item.name} item={item} onOpen={setDetail} />
                                ))}
                            </div>

                            <div className="mt-2 flex justify-between border-t border-ink pt-4 text-[16px] font-semibold text-ink">
                                <span>Total Kewajiban &amp; Modal</span>
                                <span>{formatRupiah(totalLiabilities + totalCapital + retainedEarnings)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
