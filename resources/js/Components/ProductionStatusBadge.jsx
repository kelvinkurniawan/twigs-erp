export default function ProductionStatusBadge({ production }) {
    if (production.status === 'cancelled') {
        return (
            <span className="rounded-sm bg-error/10 px-1.5 py-0.5 text-[10px] uppercase text-error">
                Dibatalkan
            </span>
        );
    }

    if (production.status === 'in_progress') {
        return (
            <span className="rounded-sm bg-hairline-soft px-1.5 py-0.5 text-[10px] uppercase text-body">
                Sedang Diproses
            </span>
        );
    }

    return production.paid_at ? (
        <span className="rounded-sm bg-hairline-soft px-1.5 py-0.5 text-[10px] uppercase text-ink">
            Lunas
        </span>
    ) : (
        <span className="rounded-sm bg-warning-soft px-1.5 py-0.5 text-[10px] uppercase text-warning-deep">
            Belum Dibayar
        </span>
    );
}
