import { formatRupiah } from '@/lib/format';

export default function ReceiptPreview({
    storeName,
    logoUrl,
    date,
    customerName,
    channelName,
    items,
    total,
    notes,
    footerNote,
}) {
    return (
        <div className="mx-auto max-w-md text-[13px] text-ink">
            <div className="text-center">
                {logoUrl && (
                    <img src={logoUrl} alt="" className="mx-auto mb-2 h-12 w-12 rounded-md object-cover shadow-border" />
                )}
                <p className="text-[16px] font-semibold">{storeName}</p>
                <p className="mt-1 text-mute">Nota Penjualan</p>
            </div>

            <div className="mt-4 space-y-1 border-y border-hairline py-3">
                <div className="flex justify-between">
                    <span className="text-mute">Tanggal</span>
                    <span>{date}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-mute">Pelanggan</span>
                    <span>{customerName ?? '-'}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-mute">Kanal</span>
                    <span>{channelName}</span>
                </div>
            </div>

            <div className="mt-3 space-y-2">
                {items.map((item) => (
                    <div key={item.id} className="flex justify-between">
                        <span>{item.label}</span>
                        <span>{formatRupiah(item.total)}</span>
                    </div>
                ))}
            </div>

            <div className="mt-3 flex justify-between border-t border-hairline pt-3 text-[14px] font-semibold">
                <span>Total</span>
                <span>{formatRupiah(total)}</span>
            </div>

            {notes && <p className="mt-3 border-t border-hairline pt-3 text-mute">{notes}</p>}

            <p className="mt-6 text-center text-mute">{footerNote}</p>
        </div>
    );
}
